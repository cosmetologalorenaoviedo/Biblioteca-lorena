import Link from "next/link";
import TarjetaEbook, { Portada } from "@/components/TarjetaEbook";
import { ajustes, ebooksPublicados } from "@/lib/datos";

export const revalidate = 60;

export default async function Inicio() {
  const [a, destacados, nuevos] = await Promise.all([
    ajustes(),
    ebooksPublicados({ destacados: true, limite: 4 }),
    ebooksPublicados({ nuevos: true, limite: 4 }),
  ]);
  const tapa = destacados.length ? destacados : nuevos;
  return (
    <>
      <section className="hero">
        <div className="contenedor grid">
          <div>
            <p className="eyebrow">Lorena Oviedo · Cosmetóloga y educadora</p>
            <h1>Biblioteca <em className="oro" style={{ fontStyle: "italic" }}>Digital</em></h1>
            <div className="linea-oro" />
            <p className="lead">{a.frase_bienvenida}</p>
            <p>{a.presentacion}</p>
            <div className="acciones">
              <Link href="/biblioteca" className="btn">Explorar la biblioteca</Link>
              <Link href="#autora" className="btn sec">Conocer a la autora</Link>
            </div>
          </div>
          {tapa.length > 0 && (
            <div className="hero-libros" aria-hidden>
              {tapa.slice(0, 2).map((e) => (<div className="p" key={e.id}><Portada e={e} /></div>))}
            </div>
          )}
        </div>
      </section>

      {destacados.length > 0 && (
        <section className="seccion">
          <div className="contenedor">
            <div className="cabecera-sec">
              <div><p className="eyebrow">Selección</p><h2>Ebooks destacados</h2></div>
              <Link href="/biblioteca" className="btn sec chico">Ver todos</Link>
            </div>
            <div className="grilla">{destacados.map((e) => <TarjetaEbook key={e.id} e={e} />)}</div>
          </div>
        </section>
      )}

      <section className="seccion alt">
        <div className="contenedor">
          <div className="cabecera-sec"><div><p className="eyebrow">Recién publicados</p><h2>Nuevos lanzamientos</h2></div></div>
          {nuevos.length ? (
            <div className="grilla">{nuevos.map((e) => <TarjetaEbook key={e.id} e={e} />)}</div>
          ) : (
            <p className="vacio">Muy pronto, nuevos títulos.</p>
          )}
        </div>
      </section>

      <section className="seccion" id="autora">
        <div className="contenedor autora">
          <div className="foto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {a.foto_autora_url ? <img src={a.foto_autora_url} alt="Lorena Oviedo" /> : null}
          </div>
          <div>
            <p className="eyebrow">Sobre la autora</p>
            <h2>Lorena Oviedo</h2>
            <div className="linea-oro" />
            {(a.bio_autora || "").split("\n").map((p, i) => <p key={i}>{p}</p>)}
            <div className="valores">
              <div><h4>Ciencia</h4><p>Contenido respaldado por evidencia y fisiología de la piel.</p></div>
              <div><h4>Práctica</h4><p>Protocolos pensados para aplicar en cabina.</p></div>
              <div><h4>Claridad</h4><p>Explicado paso a paso, para estudiar a tu ritmo.</p></div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
