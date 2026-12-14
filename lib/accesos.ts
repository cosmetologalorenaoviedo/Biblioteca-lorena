import { db } from "./supabase";
import { avisarCompra } from "./correo";

/**
 * Habilita los ebooks de un pedido. Solo se llama cuando:
 *  - Pagopar confirmó el pago (aviso con firma válida + consulta), o
 *  - la administradora verificó la transferencia en su cuenta bancaria.
 */
export async function aprobarPedido(pedidoId: string, verificadoPor: string, formaPago?: string) {
  const sb = db();
  const { data: p } = await sb.from("pedidos").select("*").eq("id", pedidoId).single();
  if (!p) throw new Error("Pedido inexistente");
  if (p.estado === "pagado") return p;

  await sb.from("pedidos").update({
    estado: "pagado", verificado_por: verificadoPor, pagado_at: new Date().toISOString(),
    forma_pago: formaPago ?? p.forma_pago,
  }).eq("id", pedidoId);

  const { data: items } = await sb.from("pedido_items").select("ebook_id,titulo").eq("pedido_id", pedidoId);
  const email = p.email.toLowerCase();
  for (const it of items ?? []) {
    if (!it.ebook_id) continue;
    await sb.from("accesos").upsert(
      { email, ebook_id: it.ebook_id, pedido_id: pedidoId, activo: true },
      { onConflict: "email,ebook_id" }
    );
  }
  await avisarCompra(email, p.nombre, (items ?? []).map((i) => i.titulo));
  return p;
}

/** Retira el acceso (pago revertido o anulado) */
export async function revocarPedido(pedidoId: string, estado: "reversado" | "cancelado") {
  const sb = db();
  await sb.from("pedidos").update({ estado }).eq("id", pedidoId);
  await sb.from("accesos").update({ activo: false }).eq("pedido_id", pedidoId);
}
