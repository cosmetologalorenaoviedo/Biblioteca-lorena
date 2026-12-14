import { notFound } from "next/navigation";
import { categorias } from "@/lib/datos";
import { db } from "@/lib/supabase";
import type { Ebook } from "@/lib/tipos";
import FormEbook from "../FormEbook";
export default async function Editar({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data } = await db().from("ebooks").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return <FormEbook cats={await categorias()} ebook={data as Ebook} />;
}
