import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminOEnull } from "@/lib/auth";
import { db } from "@/lib/supabase";
import { slugify } from "@/lib/formato";

export async function POST(req: Request) {
  if (!(await adminOEnull())) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
  const { nombre } = await req.json();
  const { count } = await db().from("categorias").select("id", { count: "exact", head: true });
  const { error } = await db().from("categorias").insert({ nombre, slug: slugify(nombre), orden: (count ?? 0) + 1 });
  if (error) return NextResponse.json({ error: "Ya existe una categoría con ese nombre" }, { status: 400 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
export async function PUT(req: Request) {
  if (!(await adminOEnull())) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
  const { id, nombre, orden } = await req.json();
  const cambios: Record<string, unknown> = {};
  if (nombre) { cambios.nombre = nombre; cambios.slug = slugify(nombre); }
  if (typeof orden === "number") cambios.orden = orden;
  const { error } = await db().from("categorias").update(cambios).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: Request) {
  if (!(await adminOEnull())) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
  const { id } = await req.json();
  await db().from("categorias").delete().eq("id", id);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
