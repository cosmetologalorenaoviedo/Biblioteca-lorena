import Link from "next/link";
import { db } from "@/lib/supabase";
import { fecha, gs, numeroWhatsApp, mensajeAprobado } from "@/lib/formato";
import type { Pedido } from "@/lib/tipos";
import ActivarAvisos from "@/components/ActivarAvisos";
import Acciones from "./Acciones";

const ESTADOS = ["todos", "pendiente", "pagado", "cancelado", "reversado"];

export default async function Pedidos({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const { estado = "todos" } = await searchParams;
  let q = db().from("pedidos").select("*, pedido_items(titulo)").order("created_at", { ascending: false }).limit(300);
  if (estado !== "todos") q = q.eq("estado", estado);
  const { data } = await q;
  const lista = (data ?? []) as (Pedido & { pedido_items: { titulo: string }[] })[];
  return (
    <>
      <h1 style={{ fontSize: "2.2rem" }}>Ventas y pagos</h1>
      <ActivarAvisos />
      <div className="chips">{ESTADOS.map((e) => <Link key={e} href={`/admin/pedidos?estado=${e}`} className={`chip ${estado === e ? "activo" : ""}`}>{e[0].toUpperCase() + e.slice(1)}</Link>)}</div>
      <p className="aviso" style={{ marginBottom: 16 }}>Los pagos con <b>Pagopar</b> se aprueban solos cuando la pasarela los confirma. Las <b>transferencias</b> se aprueban acá, únicamente después de ver el dinero acreditado en tu cuenta. Apenas aprobás, el ebook le aparece a la compradora en “Mis ebooks”. Si querés avisarle igual, usá <b>Avisar por WhatsApp</b> o <b>Copiar mensaje</b>.</p>
      <div className="scroll-x">
        <table className="tabla">
          <thead><tr><th>N°</th><th>Fecha</th><th>Compradora</th><th>Ebooks</th><th>Total</th><th>Método</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            {lista.map((p) => (
              <tr key={p.id}>
                <td>{p.numero}</td>
                <td style={{ whiteSpace: "nowrap" }}>{fecha(p.created_at)}</td>
                <td>{p.nombre}<br /><small>{p.email}{p.telefono ? ` · ${p.telefono}` : ""}{p.documento ? <><br />CI {p.documento}</> : null}{p.ruc ? <><br />RUC {p.ruc}</> : null}</small></td>
                <td style={{ fontSize: ".85rem" }}>{p.pedido_items.map((i) => i.titulo).join(", ")}</td>
                <td style={{ whiteSpace: "nowrap" }}>{gs(p.total)}</td>
                <td>{p.metodo === "pagopar" ? `Pagopar${p.forma_pago ? ` · ${p.forma_pago}` : ""}` : "Transferencia"}{p.comprobante_ref && <><br /><small>✓ {p.comprobante_ref}</small></>}</td>
                <td><span className={`estado ${p.estado}`}>{p.estado}</span>{p.verificado_por && <><br /><small>por {p.verificado_por}</small></>}</td>
                <td>{(() => { const m = mensajeAprobado(p.nombre, p.pedido_items.map((i) => i.titulo)); const n = numeroWhatsApp(p.telefono); return <Acciones p={{ id: p.id, estado: p.estado, metodo: p.metodo }} mensaje={m} whatsapp={n ? `https://wa.me/${n}?text=${encodeURIComponent(m)}` : `https://wa.me/?text=${encodeURIComponent(m)}`} />; })()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!lista.length && <p className="vacio">No hay pedidos en este estado.</p>}
    </>
  );
}
