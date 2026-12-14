import { NextResponse } from "next/server";
import { adminOEnull } from "@/lib/auth";
import { db } from "@/lib/supabase";
import { aprobarPedido, revocarPedido } from "@/lib/accesos";
import { consultarPedido } from "@/lib/pagopar";

export async function POST(req: Request) {
  const admin = await adminOEnull();
  if (!admin) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
  const { id, accion } = await req.json();
  const { data: p } = await db().from("pedidos").select("id,estado,metodo,pagopar_hash").eq("id", id).single();
  if (!p) return NextResponse.json({ error: "No existe" }, { status: 404 });

  if (accion === "aprobar") {
    // Solo transferencias: los pagos con tarjeta los confirma exclusivamente Pagopar.
    if (p.metodo !== "transferencia") return NextResponse.json({ error: "Los pagos de Pagopar se confirman solo desde la pasarela" }, { status: 400 });
    await aprobarPedido(id, admin.email!);
  } else if (accion === "consultar") {
    if (!p.pagopar_hash) return NextResponse.json({ error: "Sin datos de Pagopar" }, { status: 400 });
    const real = await consultarPedido(p.pagopar_hash);
    if (real?.pagado) await aprobarPedido(id, "pagopar", real.forma_pago);
    else return NextResponse.json({ error: "Pagopar informa que todavía NO está pagado" }, { status: 400 });
  } else if (accion === "cancelar") {
    await db().from("pedidos").update({ estado: "cancelado" }).eq("id", id).eq("estado", "pendiente");
  } else if (accion === "revocar") {
    await revocarPedido(id, "cancelado");
  }
  return NextResponse.json({ ok: true });
}
