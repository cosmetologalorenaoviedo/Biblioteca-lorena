import { notFound } from "next/navigation";
import { exigirUsuario } from "@/lib/auth";
import { db } from "@/lib/supabase";
import VisorPdf from "@/components/VisorPdf";

export const dynamic = "force-dynamic";

export default async function Leer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await exigirUsuario(`/leer/${id}`);
  const { data } = await db().from("accesos").select("id,ebooks(titulo)").eq("email", u.email!.toLowerCase()).eq("ebook_id", id).eq("activo", true).maybeSingle();
  if (!data) notFound();
  const titulo = (data.ebooks as unknown as { titulo: string }).titulo;
  return <VisorPdf fuente={`/api/leer/${id}`} titulo={titulo} marca={`Licencia personal de ${u.email}`} />;
}
