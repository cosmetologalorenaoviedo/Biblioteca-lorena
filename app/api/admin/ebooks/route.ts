import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminOEnull } from "@/lib/auth";
import { db } from "@/lib/supabase";
import { slugify } from "@/lib/formato";

const CAMPOS = ["titulo","subtitulo","descripcion","precio","temario","publico","paginas","categoria_id","paginas_muestra","publicado","destacado","nuevo","permitir_descarga","portada_url","pdf_path"];
const limpiar = (b: Record<string, unknown>) => Object.fromEntries(Object.entries(b).filter(([k]) => CAMPOS.includes(k)));

async function slugUnico(titulo: string, id?: string) {
  const base = slugify(titulo) || "ebook";
  let s = base, n = 2;
  for (;;) {
    const { data } = await db().from("ebooks").select("id").eq("slug", s).maybeSingle();
    if (!data || data.id === id) return s;
    s = `${base}-${n++}`;
  }
}
const refrescar = () => { revalidatePath("/", "layout"); };

export async function POST(req: Request) {
  if (!(await adminOEnull())) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
  const b = await req.json();
  if (!b.titulo || !(b.precio >= 0)) return NextResponse.json({ error: "Faltan título o precio" }, { status: 400 });
  const { data, error } = await db().from("ebooks").insert({ ...limpiar(b), slug: await slugUnico(b.titulo) }).select("id").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  refrescar();
  return NextResponse.json({ id: data.id });
}

export async function PUT(req: Request) {
  if (!(await adminOEnull())) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
  const b = await req.json();
  const { error } = await db().from("ebooks").update({ ...limpiar(b), updated_at: new Date().toISOString() }).eq("id", b.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  refrescar();
  return NextResponse.json({ id: b.id });
}

export async function DELETE(req: Request) {
  if (!(await adminOEnull())) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
  const { id } = await req.json();
  await db().from("ebooks").delete().eq("id", id);
  refrescar();
  return NextResponse.json({ ok: true });
}
