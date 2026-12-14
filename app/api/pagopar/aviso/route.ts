/**
 * "URL de respuesta" que se carga en Pagopar → Integrar con mi sitio web:
 *    https://TU-DOMINIO/api/pagopar/aviso
 * Pagopar avisa aquí cuando un pago se confirma o se revierte.
 */
import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { avisoValido, consultarPedido } from "@/lib/pagopar";
import { aprobarPedido, revocarPedido } from "@/lib/accesos";

export async function POST(req: Request) {
  const cuerpo = await req.json().catch(() => null);
  const r = cuerpo?.resultado?.[0];
  const sb = db();
  const valido = Boolean(r?.hash_pedido && r?.token && avisoValido(r.hash_pedido, r.token));

  const { data: pedido } = r?.hash_pedido
    ? await sb.from("pedidos").select("id,estado,total").eq("pagopar_hash", r.hash_pedido).maybeSingle()
    : { data: null };
  await sb.from("eventos_pago").insert({ pedido_id: pedido?.id ?? null, origen: "pagopar", datos: cuerpo ?? {}, valido });

  if (!valido) return NextResponse.json({ error: "Firma inválida" }, { status: 400 });
  if (!pedido) return NextResponse.json(cuerpo.resultado); // pedido desconocido: se registra y se responde 200

  // Doble verificación: consultamos el estado real directamente a Pagopar.
  const real = await consultarPedido(r.hash_pedido);
  if (real?.pagado && Number(r.monto) >= pedido.total) {
    await aprobarPedido(pedido.id, "pagopar", real.forma_pago || r.forma_pago);
  } else if (real && !real.pagado && pedido.estado === "pagado") {
    await revocarPedido(pedido.id, "reversado");
  } else if (real?.cancelado && pedido.estado === "pendiente") {
    await sb.from("pedidos").update({ estado: "cancelado" }).eq("id", pedido.id);
  }
  // Pagopar pide responder 200 devolviendo el mismo "resultado"
  return NextResponse.json(cuerpo.resultado);
}
