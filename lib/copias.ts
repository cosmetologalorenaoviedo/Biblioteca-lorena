import { db } from "./supabase";
import { marcarCopia } from "./marca-agua";

/** Devuelve un enlace TEMPORAL (minutos) a la copia personal con marca de agua. La crea la primera vez. */
export async function enlaceCopia(accesoId: string, minutos = 10, comoDescarga?: string) {
  const sb = db();
  const { data: a } = await sb
    .from("accesos")
    .select("id,email,activo,copia_path,ebook_id,pedido_id,ebooks(pdf_path,slug),pedidos(nombre,documento,numero)")
    .eq("id", accesoId)
    .single();
  if (!a || !a.activo) throw new Error("Sin acceso");
  const eb = a.ebooks as unknown as { pdf_path: string | null; slug: string };
  const pe = a.pedidos as unknown as { nombre: string; documento: string; numero: number } | null;
  if (!eb?.pdf_path) throw new Error("El ebook todavía no tiene PDF cargado");

  let ruta = a.copia_path as string | null;
  if (!ruta) {
    const { data: archivo, error } = await sb.storage.from("ebooks").download(eb.pdf_path);
    if (error || !archivo) throw new Error("No se pudo leer el PDF");
    const marcado = await marcarCopia(new Uint8Array(await archivo.arrayBuffer()), {
      nombre: pe?.nombre ?? a.email, email: a.email, documento: pe?.documento ?? "-", pedido: pe?.numero ?? "-",
    });
    ruta = `${a.id}/${eb.slug}-${Date.now()}.pdf`;
    const up = await sb.storage.from("entregas").upload(ruta, marcado, { contentType: "application/pdf", upsert: true });
    if (up.error) throw new Error("No se pudo guardar la copia");
    await sb.from("accesos").update({ copia_path: ruta }).eq("id", a.id);
  }
  const { data } = await sb.storage
    .from("entregas")
    .createSignedUrl(ruta, minutos * 60, comoDescarga ? { download: comoDescarga } : undefined);
  if (!data) throw new Error("No se pudo generar el enlace");
  return data.signedUrl;
}
