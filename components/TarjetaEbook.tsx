import Link from "next/link";
import { gs } from "@/lib/formato";
import type { Ebook } from "@/lib/tipos";
import InsigniaEstado from "./InsigniaEstado";

export function Portada({ e }: { e: Pick<Ebook, "portada_url" | "titulo"> }) {
  return e.portada_url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={e.portada_url} alt={`Portada de ${e.titulo}`} loading="lazy" />
  ) : (
    <div className="tapa-vacia"><span>{e.titulo}</span><small>LORENA OVIEDO</small></div>
  );
}

export default function TarjetaEbook({ e }: { e: Ebook }) {
  return (
    <Link href={`/ebook/${e.slug}`} className="tarjeta" aria-label={`${e.titulo}, ${gs(e.precio)}`}>
      <div className="tapa">
        <Portada e={e} />
        {e.nuevo && <span className="etiqueta">Nuevo</span>}
        <InsigniaEstado id={e.id} />
      </div>
      <div className="cuerpo">
        {e.categorias?.nombre && <span className="cat">{e.categorias.nombre}</span>}
        <h3>{e.titulo}</h3>
        {e.subtitulo && <p className="sub">{e.subtitulo}</p>}
        <span className="precio">{gs(e.precio)}</span>
      </div>
    </Link>
  );
}
