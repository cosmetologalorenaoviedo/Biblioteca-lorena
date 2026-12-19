import { NextResponse } from "next/server";
import { avisarAdmin } from "@/lib/avisos";
import { db } from "@/lib/supabase";
import { iniciarTransaccion, pagoparConfigurado } from "@/lib/pagopar";
import { usuarioActual } from "@/lib/auth";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const u = await usuarioActual();
  if (!u?.email) return NextResponse.json({ error: "Ingresá a tu cuenta para comprar" }, { status: 401 });
  const b = await req.json().catch(() => null);
  const c = { ...(b?.comprador ?? {}), email: u.email.toLowerCase() }; // el pedido siempre queda a nombre de la cuenta
  const ids: string[] = Array.isArray(b?.ebooks) ? [...new Set<string>(b.ebooks)].slice(0, 30) : [];
  const metodo = b?.metodo === "transferencia" ? "transferencia" : "pagopar";

  if (!ids.length) return NextResponse.json({ error: "El carrito está vacío" }, { status: 400 });
  if (!EMAIL.test(c.email || "")) return NextResponse.json({ error: "Ingresá a tu cuenta para comprar" }, { status: 400 });
  c.nombre = String(c.ruc && c.razon_social ? c.razon_social : (u.user_metadata?.nombre as string) || c.email).trim();
  if (metodo === "pagopar" && !pagoparConfigurado())
    return NextResponse.json({ error: "El pago con tarjeta todavía no está habilitado. Elegí transferencia." }, { status: 400 });

  const sb = db();
  // Los precios SIEMPRE se toman de la base, nunca del navegador.
  const { data: ebooks } = await sb.from("ebooks").select("id,titulo,precio,portada_url").in("id", ids).eq("publicado", true);
  if (!ebooks?.length) return NextResponse.json({ error: "Los ebooks elegidos no están disponibles" }, { status: 400 });
  const total = ebooks.reduce((s, e) => s + e.precio, 0);

  const { data: pedido, error } = await sb.from("pedidos").insert({
    email: String(c.email).toLowerCase(), nombre: c.nombre, telefono: null, documento: null,
    ruc: c.ruc || null, razon_social: c.razon_social || null, metodo, total, estado: "pendiente",
  }).select().single();
  if (error || !pedido) return NextResponse.json({ error: "No se pudo crear el pedido" }, { status: 500 });

  await sb.from("pedido_items").insert(ebooks.map((e) => ({ pedido_id: pedido.id, ebook_id: e.id, titulo: e.titulo, precio: e.precio })));

  if (metodo === "transferencia") {
    await Promise.race([
      avisarAdmin(`🛍️ Nueva compra · Pedido N° ${pedido.numero}`, `${ebooks.map((e) => e.titulo).join(", ")} · Gs. ${Number(total).toLocaleString("es-PY")} · ${String(c.email).toLowerCase()}. Revisá tu banco y aprobá.`),
      new Promise((r) => setTimeout(r, 4000)),
    ]);
    return NextResponse.json({ redirigir: `/pedido/${pedido.id}` });
  }

  try {
    const t = await iniciarTransaccion(pedido.id, total, { ...c, telefono: "", documento: c.ruc || "" }, ebooks);
    await sb.from("pedidos").update({ pagopar_hash: t.hash, pagopar_numero: t.numero }).eq("id", pedido.id);
    return NextResponse.json({ redirigir: t.url });
  } catch (e) {
    await sb.from("pedidos").update({ estado: "cancelado" }).eq("id", pedido.id);
    console.error(e);
    return NextResponse.json({ error: "No pudimos conectar con la pasarela de pago. Probá de nuevo o elegí transferencia." }, { status: 502 });
  }
}
