import Link from "next/link";
import { exigirUsuario } from "@/lib/auth";
import { db } from "@/lib/supabase";
import { Portada } from "@/components/TarjetaEbook";
import BotonDescarga from "./BotonDescarga";
import Salir from "./Salir";
import EstadoVacio from "@/components/EstadoVacio";
import { esAdminEmail } from "@/lib/auth";
import { estadosDe } from "@/lib/estados";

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
  const { pendientes } = await estadosDe(u.email!);
  const lista = (data ?? []) as unknown as { id: string; ebook_id: string; ebooks: { slug: string; titulo: string; portada_url: string | null; permitir_descarga: boolean } }[];

  return (
    <section className="seccion">
      <div className="contenedor">
        <div className="cabecera-sec">
          <div><p className="eyebrow">{u.email}</p><h1 style={{ fontSize: "clamp(2rem,5vw,2.8rem)" }}>Mis ebooks</h1></div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {esAdminEmail(u.email) && <Link href="/admin" className="btn chico oro">Ir al panel</Link>}
            <Link href="/cuenta" className="btn sec chico">Mi cuenta</Link>
            <Salir />
          </div>
        </div>
        {pendientes.length > 0 && (
          <div style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: "1.5rem" }}>Esperando aprobación</h2>
            <p style={{ color: "var(--suave)", fontSize: ".92rem", marginTop: 4 }}>Recibimos tu pedido. Apenas confirmemos el pago, estos ebooks se habilitan acá para leer y descargar.</p>
            <div className="grilla">
              {pendientes.map((p) => (
                <div key={p.ebookId} className="tarjeta en-revision">
                  <div className="tapa"><Portada e={{ portada_url: p.portada_url, titulo: p.titulo }} /><span className="etiqueta revision">Pago en revisión</span></div>
                  <div className="cuerpo">
                    <h3>{p.titulo}</h3>
                    <Link href={`/pedido/${p.pedidoId}`} className="btn sec chico" style={{ marginTop: "auto" }}>Ver pedido N° {p.numero}</Link>
                  </div>
                </div>
              ))}
            </div>
            {lista.length > 0 && <h2 style={{ fontSize: "1.5rem", marginTop: 36 }}>Listos para leer</h2>}
          </div>
        )}
        {!lista.length && pendientes.length ? null : !lista.length ? (
          <EstadoVacio
            titulo="Tu biblioteca personal está vacía"
            texto="Cuando se confirme tu compra, tus ebooks aparecen acá para leerlos o descargarlos. Si ya pagaste por transferencia, puede demorar hasta que verifiquemos el depósito."
            accion={{ href: "/biblioteca", texto: "Ver la biblioteca" }}
          />
        ) : (
          <div className="grilla">
            {lista.map((a) => (
              <div key={a.id} className="tarjeta">
                <div className="tapa"><Portada e={a.ebooks} /></div>
                <div className="cuerpo">
                  <h3>{a.ebooks.titulo}</h3>
                  <Link href={`/leer/${a.ebook_id}`} className="btn chico" style={{ marginTop: "auto" }}>Leer ahora</Link>
                  {a.ebooks.permitir_descarga && <BotonDescarga ebookId={a.ebook_id} />}
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="aviso" style={{ marginTop: 32 }}>Leé tus ebooks acá cuando quieras. Si lo descargás, el PDF lleva tu correo como licencia personal: por favor no lo compartas.</p>
      </div>
    </section>
  );
}
