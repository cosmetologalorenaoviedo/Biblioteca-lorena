import { notFound } from "next/navigation";
import VisorPdf from "@/components/VisorPdf";
import { ebookPorSlug } from "@/lib/datos";

export default async function Muestra({ params }: { params: Promise<{ slug: string }> }) {
  const e = await ebookPorSlug((await params).slug);
  if (!e?.muestra_path) notFound();
  return <VisorPdf fuente={`/api/muestra/${e.slug}`} titulo={`Muestra · ${e.titulo}`} marca="Vista previa de algunas páginas. El ebook completo se habilita al comprar." />;
}
