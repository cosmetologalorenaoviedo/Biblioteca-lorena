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

  // --- Visitas (anónimas) de los últimos 30 días
  const hace30 = new Date(Date.now() - 30 * 864e5);
  type Vis = { created_at: string; visitante: string; ruta: string; ebook_slug: string | null; origen: string | null; dispositivo: string | null };
  const vis: Vis[] = [];
  for (let desde = 0; desde < 200000; desde += 1000) {
    const { data } = await sb.from("visitas").select("created_at,visitante,ruta,ebook_slug,origen,dispositivo").gte("created_at", hace30.toISOString()).order("id").range(desde, desde + 999);
    vis.push(...((data ?? []) as Vis[]));
    if (!data || data.length < 1000) break;
  }
  const { data: ebs } = await sb.from("ebooks").select("slug,titulo");
  const { count: pedidos30 } = await sb.from("pedidos").select("id", { count: "exact", head: true }).gte("created_at", hace30.toISOString());
  const V = vis ?? [];
  const tz = "America/Asuncion";
  const diaDe = (d: string | Date) => new Date(d).toLocaleDateString("en-CA", { timeZone: tz });
  const hoy = diaDe(new Date());
  const hace7 = Date.now() - 7 * 864e5;
  const unicos = (f: (x: (typeof V)[number]) => boolean) => new Set(V.filter(f).map((x) => x.visitante)).size;
  const vHoy = unicos((x) => diaDe(x.created_at) === hoy);
  const v7 = unicos((x) => new Date(x.created_at).getTime() >= hace7);
  const v30 = unicos(() => true);
  const vieronEbook = unicos((x) => !!x.ebook_slug);
  const fueronCarrito = unicos((x) => x.ruta.startsWith("/carrito"));
  const titulo = new Map((ebs ?? []).map((e) => [e.slug, e.titulo]));
  const porLibro = new Map<string, Set<string>>();
  for (const x of V) if (x.ebook_slug) { const s = porLibro.get(x.ebook_slug) ?? new Set(); s.add(x.visitante); porLibro.set(x.ebook_slug, s); }
  const libros = [...porLibro.entries()].map(([s, set]) => [titulo.get(s) ?? s, set.size] as const).sort((a, b) => b[1] - a[1]);
  const maxLibro = libros[0]?.[1] || 1;
  const porOrigen = new Map<string, Set<string>>();
  for (const x of V) { const k = x.origen || "directo"; const s = porOrigen.get(k) ?? new Set(); s.add(x.visitante); porOrigen.set(k, s); }
  const origenes = [...porOrigen.entries()].map(([k, s]) => [k, s.size] as const).sort((a, b) => b[1] - a[1]);
  const maxOrigen = origenes[0]?.[1] || 1;
  const enCelular = unicos((x) => x.dispositivo === "celular");
  const dias: { etiqueta: string; n: number }[] = [];
  for (let k = 13; k >= 0; k--) {
    const d = new Date(Date.now() - k * 864e5), clave = diaDe(d);
    dias.push({ etiqueta: d.toLocaleDateString("es-PY", { timeZone: tz, day: "numeric" }), n: unicos((x) => diaDe(x.created_at) === clave) });
  }
  const maxDia = Math.max(1, ...dias.map((d) => d.n));
  const nombreOrigen: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", whatsapp: "WhatsApp", tiktok: "TikTok", google: "Google", directo: "Directo o enlace copiado", "otro sitio": "Otro sitio" };

  return (
    <>
      <h1 style={{ fontSize: "2.2rem" }}>Resumen</h1>
      <h2 style={{ fontSize: "1.5rem", margin: "8px 0 12px" }}>Visitas a la tienda</h2>
      <div className="kpis">
        <div className="kpi"><span>PERSONAS HOY</span><b>{vHoy}</b></div>
        <div className="kpi"><span>ÚLTIMOS 7 DÍAS</span><b>{v7}</b></div>
        <div className="kpi"><span>ÚLTIMOS 30 DÍAS</span><b>{v30}</b></div>
        <div className="kpi"><span>DESDE CELULAR</span><b>{v30 ? Math.round((enCelular / v30) * 100) : 0}%</b></div>
      </div>
      <div className="panel" style={{ marginBottom: 24 }}>
        <h3>Personas por día (últimas 2 semanas)</h3>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 150 }}>
          {dias.map((d, i) => (
            <div key={i} style={{ flex: 1, textAlign: "center", fontSize: ".7rem" }}>
              <div style={{ fontSize: ".7rem", color: "var(--suave)" }}>{d.n || ""}</div>
              <div title={`${d.n} personas`} style={{ height: Math.max(3, (d.n / maxDia) * 110), background: "var(--oro)", borderRadius: "5px 5px 0 0" }} />
              <div style={{ marginTop: 6 }}>{d.etiqueta}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="panel" style={{ marginBottom: 24 }}>
        <h3>Del interés a la compra (30 días)</h3>
        {[["Entraron a la tienda", v30], ["Abrieron algún ebook", vieronEbook], ["Llegaron al carrito", fueronCarrito], ["Hicieron un pedido", pedidos30 ?? 0]].map(([t, n]) => (
          <div key={t as string} style={{ margin: "12px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".92rem" }}><span>{t}</span><span>{n}</span></div>
            <div className="barra"><i style={{ width: `${v30 ? ((n as number) / v30) * 100 : 0}%` }} /></div>
          </div>
        ))}
      </div>
      <div className="panel" style={{ marginBottom: 24 }}>
        <h3>Ebooks más vistos (30 días)</h3>
        {!libros.length && <p>Todavía nadie abrió un ebook. Las visitas se cuentan desde hoy.</p>}
        {libros.map(([t, n]) => (
          <div key={t} style={{ margin: "12px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".92rem" }}><span>{t}</span><span>{n} {n === 1 ? "persona" : "personas"}</span></div>
            <div className="barra"><i style={{ width: `${(n / maxLibro) * 100}%` }} /></div>
          </div>
        ))}
      </div>
      <div className="panel" style={{ marginBottom: 32 }}>
        <h3>De dónde llegan (30 días)</h3>
        {!origenes.length && <p>Todavía no hay visitas registradas.</p>}
        {origenes.map(([k, n]) => (
          <div key={k} style={{ margin: "12px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".92rem" }}><span>{nombreOrigen[k] ?? k}</span><span>{n}</span></div>
            <div className="barra"><i style={{ width: `${(n / maxOrigen) * 100}%` }} /></div>
          </div>
        ))}
        <p style={{ fontSize: ".8rem", color: "var(--suave)", marginTop: 12 }}>Se cuentan personas distintas, sin nombre ni correo. Tus propias visitas como administradora no se cuentan.</p>
      </div>
      <h2 style={{ fontSize: "1.5rem", margin: "8px 0 12px" }}>Ventas</h2>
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
