import { db } from "./supabase";
import type { Categoria, Ebook } from "./tipos";

const CAMPOS_PUBLICOS =
  "id,slug,titulo,subtitulo,descripcion,precio,temario,publico,paginas,categoria_id,portada_url,paginas_muestra,muestra_path,permitir_descarga,publicado,destacado,nuevo,created_at,categorias(nombre,slug)";

export async function categorias(): Promise<Categoria[]> {
  const { data } = await db().from("categorias").select("*").order("orden");
  return data ?? [];
}

export async function ebooksPublicados(opc: { categoria?: string; destacados?: boolean; nuevos?: boolean; limite?: number } = {}) {
  let q = db().from("ebooks").select(CAMPOS_PUBLICOS).eq("publicado", true).order("created_at", { ascending: false });
  if (opc.destacados) q = q.eq("destacado", true);
  if (opc.nuevos) q = q.eq("nuevo", true);
  if (opc.categoria) {
    const { data: c } = await db().from("categorias").select("id").eq("slug", opc.categoria).maybeSingle();
    if (!c) return [];
    q = q.eq("categoria_id", c.id);
  }
  if (opc.limite) q = q.limit(opc.limite);
  const { data } = await q;
  return (data ?? []) as unknown as Ebook[];
}

export async function ebookPorSlug(slug: string) {
  const { data } = await db().from("ebooks").select(CAMPOS_PUBLICOS).eq("slug", slug).eq("publicado", true).maybeSingle();
  return data as unknown as Ebook | null;
}

export async function ajustes(): Promise<Record<string, string>> {
  const { data } = await db().from("ajustes").select("clave,valor");
  return Object.fromEntries((data ?? []).map((a) => [a.clave, a.valor]));
}
