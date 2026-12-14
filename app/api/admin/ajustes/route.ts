import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminOEnull } from "@/lib/auth";
import { db } from "@/lib/supabase";

const PERMITIDAS = ["frase_bienvenida", "presentacion", "bio_autora", "datos_transferencia", "whatsapp", "instagram", "foto_autora_url"];
export async function POST(req: Request) {
  if (!(await adminOEnull())) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
  const b = await req.json();
  const filas = PERMITIDAS.filter((k) => k in b).map((clave) => ({ clave, valor: String(b[clave] ?? "") }));
  await db().from("ajustes").upsert(filas);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
