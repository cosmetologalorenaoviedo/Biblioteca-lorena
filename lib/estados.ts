import { db } from "./supabase";

/** Qué ebooks ya son de este correo y cuáles están esperando que se apruebe el pago. */
export async function estadosDe(email: string) {
  const sb = db();
  const e = email.toLowerCase();
  const [{ data: acc }, { data: ped }] = await Promise.all([
    sb.from("accesos").select("ebook_id").eq("email", e).eq("activo", true),
    sb.from("pedidos").select("id,numero,created_at,pedido_items(ebook_id,titulo,ebooks(slug,portada_url))").eq("email", e).eq("estado", "pendiente").order("created_at", { ascending: false }),
  ]);
  const comprados = new Set((acc ?? []).map((a) => a.ebook_id as string));
  type Item = { ebook_id: string | null; titulo: string; ebooks: { slug: string; portada_url: string | null } | null };
  const pendientes: { pedidoId: string; numero: number; ebookId: string; titulo: string; slug: string | null; portada_url: string | null }[] = [];
  for (const p of (ped ?? []) as unknown as { id: string; numero: number; pedido_items: Item[] }[])
    for (const i of p.pedido_items)
      if (i.ebook_id && !comprados.has(i.ebook_id) && !pendientes.some((x) => x.ebookId === i.ebook_id))
        pendientes.push({ pedidoId: p.id, numero: p.numero, ebookId: i.ebook_id, titulo: i.titulo, slug: i.ebooks?.slug ?? null, portada_url: i.ebooks?.portada_url ?? null });
  return { comprados: [...comprados], pendientes };
}
