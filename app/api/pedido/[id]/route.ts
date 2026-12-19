import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { avisarAdmin } from "@/lib/avisos";

// La compradora avisa que ya transfirió. NO habilita el acceso: solo le avisa a la administradora para que revise su banco.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = await req.json().catch(() => ({}));
  const ref = String(b.comprobante_ref || "").trim().slice(0, 120) || "Avisó que ya transfirió";
  const sb = db();
  const { data: p } = await sb.from("pedidos").select("numero,total,email,comprobante_ref").eq("id", id).eq("estado", "pendiente").eq("metodo", "transferencia").maybeSingle();
  if (!p) return NextResponse.json({ error: "Pedido no disponible" }, { status: 404 });
  await sb.from("pedidos").update({ comprobante_ref: ref }).eq("id", id);
  if (!p.comprobante_ref)
    await Promise.race([
      avisarAdmin(`💸 Pedido N° ${p.numero}: ya transfirió`, `${p.email} dice que ya transfirió Gs. ${Number(p.total).toLocaleString("es-PY")}. Fijate en tu banco y aprobá.`),
      new Promise((r) => setTimeout(r, 4000)),
    ]);
  return NextResponse.json({ ok: true });
}
