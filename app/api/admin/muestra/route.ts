import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminOEnull } from "@/lib/auth";
import { db } from "@/lib/supabase";
import { crearMuestra } from "@/lib/marca-agua";

export const maxDuration = 60;

// Genera la muestra (primeras N páginas) desde el PDF privado y cuenta las páginas.
export async function POST(req: Request) {
  if (!(await adminOEnull())) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
  const { id, pdfNuevo } = await req.json();
  const sb = db();
  const { data: e } = await sb.from("ebooks").select("id,slug,pdf_path,paginas,paginas_muestra").eq("id", id).single();
  if (!e?.pdf_path) return NextResponse.json({ error: "El ebook no tiene PDF" }, { status: 400 });
  const { data: archivo } = await sb.storage.from("ebooks").download(e.pdf_path);
  if (!archivo) return NextResponse.json({ error: "No se pudo leer el PDF" }, { status: 500 });
  try {
    const { bytes, totalPaginas } = await crearMuestra(new Uint8Array(await archivo.arrayBuffer()), e.paginas_muestra);
    const ruta = `${e.slug}-${Date.now()}.pdf`;
    await sb.storage.from("muestras").upload(ruta, bytes, { contentType: "application/pdf" });
    await sb.from("ebooks").update({ muestra_path: ruta, paginas: e.paginas || totalPaginas }).eq("id", id);
    // Si se reemplazó el PDF, las copias personales se regeneran con la versión nueva.
    if (pdfNuevo) await sb.from("accesos").update({ copia_path: null }).eq("ebook_id", id);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, totalPaginas });
  } catch {
    return NextResponse.json({ error: "No se pudo procesar el PDF (¿está protegido con contraseña?)" }, { status: 400 });
  }
}
