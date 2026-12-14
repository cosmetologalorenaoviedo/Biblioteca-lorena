import Link from "next/link";
import { gs } from "@/lib/formato";
import type { Ebook } from "@/lib/tipos";

export function Portada({ e }: { e: Pick<Ebook, "portada_url" | "titulo"> }) {
  return e.portada_url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={e.portada_url} alt={`Portada de ${e.titulo}`} loading="lazy" />
  ) : (
    <div className="tapa-vacia">{e.titulo}</div>
  );
}

export default function TarjetaEbook({ e }: { e: Ebook }) {
  return (
    <Link href={`/ebook/${e.slug}`} className="tarjeta">
      <div className="tapa">
        <Portada e={e} />
        {e.nuevo && <span className="etiqueta">Nuevo</span>}
      </div>
      <div className="cuerpo">
        {e.categorias?.nombre && <span className="cat">{e.categorias.nombre}</span>}
        <h3>{e.titulo}</h3>
        {e.subtitulo && <p style={{ fontSize: ".92rem", margin: 0 }}>{e.subtitulo}</p>}
        <span className="precio">{gs(e.precio)}</span>
      </div>
    </Link>
  );
}
