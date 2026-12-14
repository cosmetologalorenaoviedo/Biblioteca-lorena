import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";

// Enlace temporal (5 min) a la muestra. Nunca se entrega el PDF completo.
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data: e } = await db().from("ebooks").select("muestra_path").eq("slug", slug).eq("publicado", true).maybeSingle();
  if (!e?.muestra_path) return NextResponse.json({ error: "Sin muestra" }, { status: 404 });
  const { data } = await db().storage.from("muestras").createSignedUrl(e.muestra_path, 300);
  return NextResponse.json({ url: data?.signedUrl }, { headers: { "Cache-Control": "no-store" } });
}
