import { NextResponse } from "next/server";
import { adminOEnull } from "@/lib/auth";
import { db } from "@/lib/supabase";
import { avisarAdmin } from "@/lib/avisos";

// La administradora activa (o prueba) los avisos en este celular.
export async function POST(req: Request) {
  const admin = await adminOEnull();
  if (!admin) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  if (b.prueba) {
    await avisarAdmin("Avisos activados ✓", "Así te va a llegar cada compra nueva de la biblioteca.");
    return NextResponse.json({ ok: true });
  }
  const s = b.suscripcion;
  if (!s?.endpoint || !s?.keys) return NextResponse.json({ error: "Suscripción inválida" }, { status: 400 });
  await db().from("push_suscripciones").upsert({ endpoint: s.endpoint, datos: s, email: admin.email });
  return NextResponse.json({ ok: true });
}
