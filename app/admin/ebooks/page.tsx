import Link from "next/link";
import { db } from "@/lib/supabase";
import { gs } from "@/lib/formato";

export default async function ListaEbooks() {
  const { data } = await db().from("ebooks").select("id,titulo,precio,publicado,destacado,nuevo,pdf_path,muestra_path,categorias(nombre)").order("created_at", { ascending: false });
  return (
    <>
      <div className="cabecera-sec"><h1 style={{ fontSize: "2.2rem", margin: 0 }}>Ebooks</h1><Link href="/admin/ebooks/nuevo" className="btn">+ Nuevo ebook</Link></div>
      <div className="scroll-x">
        <table className="tabla">
          <thead><tr><th>Título</th><th>Categoría</th><th>Precio</th><th>Estado</th><th>Archivos</th><th></th></tr></thead>
          <tbody>
            {(data ?? []).map((e) => (
              <tr key={e.id}>
                <td>{e.titulo}{e.destacado && " ★"}</td>
                <td>{(e.categorias as unknown as { nombre: string } | null)?.nombre ?? "—"}</td>
                <td>{gs(e.precio)}</td>
                <td><span className={`estado ${e.publicado ? "pagado" : "pendiente"}`}>{e.publicado ? "Publicado" : "Borrador"}</span></td>
                <td style={{ fontSize: ".82rem" }}>{e.pdf_path ? "PDF ✓" : "Sin PDF"} · {e.muestra_path ? "Muestra ✓" : "Sin muestra"}</td>
                <td><Link href={`/admin/ebooks/${e.id}`} className="btn sec chico">Editar</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
