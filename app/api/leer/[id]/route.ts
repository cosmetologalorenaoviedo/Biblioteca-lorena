import { NextResponse } from "next/server";
import { usuarioActual } from "@/lib/auth";
import { db } from "@/lib/supabase";
import { enlaceCopia } from "@/lib/copias";

export const maxDuration = 60;

// Devuelve un enlace que vence en 5 minutos, solo para quien compró.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await usuarioActual();
  if (!u?.email) return NextResponse.json({ error: "Ingresá con tu correo" }, { status: 401 });
  const { data: a } = await db().from("accesos").select("id").eq("email", u.email.toLowerCase()).eq("ebook_id", id).eq("activo", true).maybeSingle();
  if (!a) return NextResponse.json({ error: "No tenés acceso a este ebook" }, { status: 403 });
  try {
    return NextResponse.json({ url: await enlaceCopia(a.id, 5) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
