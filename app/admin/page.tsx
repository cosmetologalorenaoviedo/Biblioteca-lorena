import Link from "next/link";
import { db } from "@/lib/supabase";
import { gs } from "@/lib/formato";

export default async function Resumen() {
  const sb = db();
  const { data: pagados } = await sb.from("pedidos").select("id,total,pagado_at,email").eq("estado", "pagado");
  const { count: pendientes } = await sb.from("pedidos").select("id", { count: "exact", head: true }).eq("estado", "pendiente");
  const { data: items } = await sb.from("pedido_items").select("titulo,precio,pedidos!inner(estado)").eq("pedidos.estado", "pagado");
  const p = pagados ?? [];
  const ahora = new Date();
  const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
  const total = p.reduce((s, x) => s + x.total, 0);
  const mes = p.filter((x) => x.pagado_at && new Date(x.pagado_at) >= inicioMes).reduce((s, x) => s + x.total, 0);
  const compradoras = new Set(p.map((x) => x.email)).size;

  const porEbook = new Map<string, { n: number; monto: number }>();
  for (const i of items ?? []) {
    const v = porEbook.get(i.titulo) ?? { n: 0, monto: 0 };
    porEbook.set(i.titulo, { n: v.n + 1, monto: v.monto + i.precio });
  }
  const ranking = [...porEbook.entries()].sort((a, b) => b[1].monto - a[1].monto);
  const max = ranking[0]?.[1].monto || 1;

  const meses: { etiqueta: string; monto: number }[] = [];
  for (let k = 5; k >= 0; k--) {
    const d = new Date(ahora.getFullYear(), ahora.getMonth() - k, 1);
    const h = new Date(ahora.getFullYear(), ahora.getMonth() - k + 1, 1);
    meses.push({
      etiqueta: d.toLocaleDateString("es-PY", { month: "short" }),
      monto: p.filter((x) => x.pagado_at && new Date(x.pagado_at) >= d && new Date(x.pagado_at) < h).reduce((s, x) => s + x.total, 0),
    });
  }
  const maxMes = Math.max(1, ...meses.map((m) => m.monto));

  return (
    <>
      <h1 style={{ fontSize: "2.2rem" }}>Resumen</h1>
      <div className="kpis">
        <div className="kpi"><span>VENTAS DEL MES</span><b>{gs(mes)}</b></div>
        <div className="kpi"><span>VENTAS TOTALES</span><b>{gs(total)}</b></div>
        <div className="kpi"><span>PEDIDOS PAGADOS</span><b>{p.length}</b></div>
        <div className="kpi"><span>COMPRADORAS</span><b>{compradoras}</b></div>
        <div className="kpi"><span>PENDIENTES DE PAGO</span><b><Link href="/admin/pedidos?estado=pendiente">{pendientes ?? 0}</Link></b></div>
      </div>
      <div className="panel" style={{ marginBottom: 24 }}>
        <h3>Últimos 6 meses</h3>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 160 }}>
          {meses.map((m) => (
            <div key={m.etiqueta} style={{ flex: 1, textAlign: "center", fontSize: ".75rem" }}>
              <div title={gs(m.monto)} style={{ height: Math.max(4, (m.monto / maxMes) * 120), background: "var(--oro)", borderRadius: "6px 6px 0 0" }} />
              <div style={{ marginTop: 6 }}>{m.etiqueta}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="panel">
        <h3>Ebooks más vendidos</h3>
        {!ranking.length && <p>Todavía no hay ventas confirmadas.</p>}
        {ranking.map(([t, v]) => (
          <div key={t} style={{ margin: "12px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".92rem" }}><span>{t}</span><span>{v.n} · {gs(v.monto)}</span></div>
            <div className="barra"><i style={{ width: `${(v.monto / max) * 100}%` }} /></div>
          </div>
        ))}
      </div>
    </>
  );
}
