import Link from "next/link";

export default function EstadoVacio({ titulo, texto, accion, secundaria }: {
  titulo: string; texto: string;
  accion?: { href: string; texto: string }; secundaria?: { href: string; texto: string };
}) {
  return (
    <div className="vacio-ed">
      <div className="marca" aria-hidden>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5v-13Z"/><path d="M13 4h5.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H13V4Z"/></svg>
      </div>
      <h2>{titulo}</h2>
      <p>{texto}</p>
      <div className="acciones">
        {accion && <Link href={accion.href} className="btn">{accion.texto}</Link>}
        {secundaria && <Link href={secundaria.href} className="btn sec">{secundaria.texto}</Link>}
      </div>
    </div>
  );
}
