import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { enlaceCopia } from "@/lib/copias";

export const maxDuration = 60;

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const sb = db();
  const { data: e } = await sb.from("enlaces_descarga").select("*, accesos(ebooks(slug))").eq("token", token).maybeSingle();
  const vencido = !e || new Date(e.expira_at) < new Date() || e.usos >= e.max_usos;
  if (vencido) return new NextResponse("Este enlace de descarga venció. Generá uno nuevo desde Mis ebooks.", { status: 410, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  await sb.from("enlaces_descarga").update({ usos: e.usos + 1 }).eq("token", token);
  const slug = (e.accesos as unknown as { ebooks: { slug: string } }).ebooks.slug;
  const url = await enlaceCopia(e.acceso_id, 1, `${slug}.pdf`);
  return NextResponse.redirect(url, { headers: { "Cache-Control": "no-store" } });
}
