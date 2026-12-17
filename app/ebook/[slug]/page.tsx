import Link from "next/link";
import { notFound } from "next/navigation";
import BotonAgregar from "@/components/BotonAgregar";
import { Portada } from "@/components/TarjetaEbook";
import { ebookPorSlug } from "@/lib/datos";
import { gs } from "@/lib/formato";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const e = await ebookPorSlug((await params).slug);
  return e ? { title: e.titulo, description: e.descripcion.slice(0, 160), openGraph: { images: e.portada_url ? [e.portada_url] : [] } } : {};
}

export default async function Detalle({ params }: { params: Promise<{ slug: string }> }) {
  const e = await ebookPorSlug((await params).slug);
  if (!e) notFound();
  return (
    <div className="contenedor detalle con-compra-fija">
      <div className="tapa-g"><Portada e={e} /></div>
      <div>
        <Link href={e.categorias?.slug ? `/biblioteca?cat=${e.categorias.slug}` : "/biblioteca"} className="volver">← {e.categorias?.nombre ?? "Biblioteca"}</Link>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3.2rem)", marginTop: 12 }}>{e.titulo}</h1>
        {e.subtitulo && <p style={{ fontSize: "1.15rem" }}>{e.subtitulo}</p>}
        <div className="precio-g">{gs(e.precio)}</div>
        <div className="compra" id="comprar">
          <BotonAgregar item={{ id: e.id, slug: e.slug, titulo: e.titulo, precio: e.precio, portada_url: e.portada_url }} />
          {e.muestra_path && <Link href={`/ebook/${e.slug}/muestra`} className="btn sec">Ver una muestra</Link>}
        </div>
        <div className="ficha">
          <div><span>FORMATO</span><b>Ebook PDF</b></div>
          {e.paginas ? <div><span>PÁGINAS</span><b>{e.paginas}</b></div> : null}
          <div><span>ACCESO</span><b>Inmediato al confirmarse el pago</b></div>
        </div>
        <h3>Descripción</h3>
        {e.descripcion.split("\n").filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
        {e.publico && (<><h3 style={{ marginTop: 28 }}>¿Para quién es?</h3><p>{e.publico}</p></>)}
        {e.temario.length > 0 && (
          <><h3 style={{ marginTop: 28 }}>Temario completo</h3><ol className="temario">{e.temario.map((t, i) => <li key={i}>{t}</li>)}</ol></>
        )}
        <p className="aviso" style={{ marginTop: 28 }}>Material de uso personal. Si lo descargás, tu copia incluye tu nombre y correo como licencia.</p>
      </div>
      <div className="compra-fija">
        <span className="precio">{gs(e.precio)}</span>
        <BotonAgregar compacto item={{ id: e.id, slug: e.slug, titulo: e.titulo, precio: e.precio, portada_url: e.portada_url }} />
      </div>
    </div>
  );
}
