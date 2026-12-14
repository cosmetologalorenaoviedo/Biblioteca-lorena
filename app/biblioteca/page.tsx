import TarjetaEbook from "@/components/TarjetaEbook";
import ChipsCategorias from "@/components/ChipsCategorias";
import EstadoVacio from "@/components/EstadoVacio";
import { categorias, ebooksPublicados } from "@/lib/datos";

export const revalidate = 60;
export const metadata = { title: "Biblioteca" };

export default async function Biblioteca({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  const [cats, lista] = await Promise.all([categorias(), ebooksPublicados({ categoria: cat })]);
  const nombreCat = cats.find((c) => c.slug === cat)?.nombre;
  return (
    <section className="seccion">
      <div className="contenedor">
        <p className="eyebrow">Catálogo</p>
        <h1 className="titulo-pagina">{nombreCat ?? "La biblioteca"}</h1>
        <div className="linea-oro" />
        <ChipsCategorias cats={cats} actual={cat} />
        {lista.length ? (
          <>
            <p className="small" style={{ color: "var(--suave)", fontSize: ".86rem", marginTop: -12, marginBottom: 20 }}>
              {lista.length} {lista.length === 1 ? "ebook" : "ebooks"}
            </p>
            <div className="grilla">{lista.map((e) => <TarjetaEbook key={e.id} e={e} />)}</div>
          </>
        ) : cat ? (
          <EstadoVacio
            titulo="Muy pronto en esta categoría"
            texto={`Todavía no hay ebooks de ${nombreCat ?? "esta categoría"}. Mientras tanto, explorá el resto de la biblioteca.`}
            accion={{ href: "/biblioteca", texto: "Ver todos los ebooks" }}
          />
        ) : (
          <EstadoVacio
            titulo="La biblioteca se está preparando"
            texto="Muy pronto vas a encontrar acá los primeros ebooks. Seguinos en Instagram para enterarte de cada lanzamiento."
            accion={{ href: "/", texto: "Volver al inicio" }}
          />
        )}
      </div>
    </section>
  );
}
