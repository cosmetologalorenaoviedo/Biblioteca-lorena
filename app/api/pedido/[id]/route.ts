import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";

// La compradora informa su N° de comprobante. NO habilita el acceso: solo ayuda a la verificación.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = await req.json().catch(() => ({}));
  const ref = String(b.comprobante_ref || "").slice(0, 120);
  if (!ref) return NextResponse.json({ error: "Falta la referencia" }, { status: 400 });
  await db().from("pedidos").update({ comprobante_ref: ref }).eq("id", id).eq("estado", "pendiente").eq("metodo", "transferencia");
  return NextResponse.json({ ok: true });
}
