import Link from "next/link";
import { exigirUsuario } from "@/lib/auth";
import { db } from "@/lib/supabase";
import { Portada } from "@/components/TarjetaEbook";
import BotonDescarga from "./BotonDescarga";
import Salir from "./Salir";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mis ebooks" };

export default async function MisEbooks() {
  const u = await exigirUsuario();
  const { data } = await db()
    .from("accesos")
    .select("id,ebook_id,created_at,ebooks(slug,titulo,portada_url,permitir_descarga)")
    .eq("email", u.email!.toLowerCase())
    .eq("activo", true)
    .order("created_at", { ascending: false });
  const lista = (data ?? []) as unknown as { id: string; ebook_id: string; ebooks: { slug: string; titulo: string; portada_url: string | null; permitir_descarga: boolean } }[];

  return (
    <section className="seccion">
      <div className="contenedor">
        <div className="cabecera-sec">
          <div><p className="eyebrow">{u.email}</p><h1 style={{ fontSize: "clamp(2rem,5vw,2.8rem)" }}>Mis ebooks</h1></div>
          <Salir />
        </div>
        {!lista.length ? (
          <div className="vacio"><p>Todavía no tenés ebooks habilitados con este correo.</p><Link className="btn" href="/biblioteca">Ver la biblioteca</Link></div>
        ) : (
          <div className="grilla">
            {lista.map((a) => (
              <div key={a.id} className="tarjeta">
                <div className="tapa"><Portada e={a.ebooks} /></div>
                <div className="cuerpo">
                  <h3>{a.ebooks.titulo}</h3>
                  <Link href={`/leer/${a.ebook_id}`} className="btn chico" style={{ marginTop: "auto" }}>Leer en la plataforma</Link>
                  {a.ebooks.permitir_descarga && <BotonDescarga ebookId={a.ebook_id} />}
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="aviso" style={{ marginTop: 32 }}>Cada copia lleva tu nombre, cédula y correo como licencia personal. Por favor no la compartas.</p>
      </div>
    </section>
  );
}
