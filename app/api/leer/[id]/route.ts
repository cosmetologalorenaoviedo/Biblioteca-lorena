import { NextResponse } from "next/server";
import { usuarioActual } from "@/lib/auth";
import { db } from "@/lib/supabase";

// Lectura dentro de la tienda: se muestra el PDF ORIGINAL, sin marca de agua.
// Solo para quien compró, con un enlace que vence en 5 minutos.
// La marca de agua personal se aplica únicamente a la copia que se descarga (/api/descarga y /d/[token]).
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await usuarioActual();
  if (!u?.email) return NextResponse.json({ error: "Ingresá a tu cuenta" }, { status: 401 });
  const sb = db();
  const { data: a } = await sb.from("accesos").select("id,ebooks(pdf_path)").eq("email", u.email.toLowerCase()).eq("ebook_id", id).eq("activo", true).maybeSingle();
  if (!a) return NextResponse.json({ error: "No tenés acceso a este ebook" }, { status: 403 });
  const ruta = (a.ebooks as unknown as { pdf_path: string | null } | null)?.pdf_path;
  if (!ruta) return NextResponse.json({ error: "El ebook todavía no tiene PDF cargado" }, { status: 404 });
  const { data } = await sb.storage.from("ebooks").createSignedUrl(ruta, 300);
  if (!data) return NextResponse.json({ error: "No se pudo abrir el ebook" }, { status: 500 });
  return NextResponse.json({ url: data.signedUrl }, { headers: { "Cache-Control": "no-store" } });
}
