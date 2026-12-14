import { db } from "@/lib/supabase";
import { fecha, gs } from "@/lib/formato";

export default async function Compradores() {
  const { data } = await db().from("pedidos").select("email,nombre,telefono,documento,total,pagado_at").eq("estado", "pagado").order("pagado_at", { ascending: false });
  const m = new Map<string, { nombre: string; telefono: string; documento: string; compras: number; total: number; ultima: string }>();
  for (const p of data ?? []) {
    const v = m.get(p.email);
    if (v) { v.compras++; v.total += p.total; }
    else m.set(p.email, { nombre: p.nombre, telefono: p.telefono, documento: p.documento, compras: 1, total: p.total, ultima: p.pagado_at! });
  }
  const filas = [...m.entries()];
  const csv = "data:text/csv;charset=utf-8," + encodeURIComponent(["Nombre,Correo,Celular,CI,Compras,Total"].concat(filas.map(([e, v]) => [v.nombre, e, v.telefono, v.documento, v.compras, v.total].join(","))).join("\n"));
  return (
    <>
      <div className="cabecera-sec"><h1 style={{ fontSize: "2.2rem", margin: 0 }}>Compradores ({filas.length})</h1><a className="btn sec chico" href={csv} download="compradores.csv">Descargar lista (Excel/CSV)</a></div>
      <div className="scroll-x">
        <table className="tabla">
          <thead><tr><th>Nombre</th><th>Contacto</th><th>Compras</th><th>Total</th><th>Última compra</th></tr></thead>
          <tbody>{filas.map(([email, v]) => (
            <tr key={email}><td>{v.nombre}<br /><small>CI {v.documento}</small></td><td>{email}<br /><small><a href={`https://wa.me/595${v.telefono.replace(/\D/g, "").replace(/^0/, "")}`} target="_blank" rel="noopener">{v.telefono}</a></small></td><td>{v.compras}</td><td>{gs(v.total)}</td><td>{fecha(v.ultima)}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
