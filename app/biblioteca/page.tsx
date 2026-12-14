import Link from "next/link";
import TarjetaEbook from "@/components/TarjetaEbook";
import { categorias, ebooksPublicados } from "@/lib/datos";

export const revalidate = 60;
export const metadata = { title: "Biblioteca" };

export default async function Biblioteca({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  const [cats, lista] = await Promise.all([categorias(), ebooksPublicados({ categoria: cat })]);
  return (
    <section className="seccion">
      <div className="contenedor">
        <p className="eyebrow">Catálogo</p>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>La biblioteca</h1>
        <div className="linea-oro" />
        <div className="chips">
          <Link href="/biblioteca" className={`chip ${!cat ? "activo" : ""}`}>Todos</Link>
          {cats.map((c) => (
            <Link key={c.id} href={`/biblioteca?cat=${c.slug}`} className={`chip ${cat === c.slug ? "activo" : ""}`}>{c.nombre}</Link>
          ))}
        </div>
        {lista.length ? (
          <div className="grilla">{lista.map((e) => <TarjetaEbook key={e.id} e={e} />)}</div>
        ) : (
          <p className="vacio">Todavía no hay ebooks en esta categoría.</p>
        )}
      </div>
    </section>
  );
}
