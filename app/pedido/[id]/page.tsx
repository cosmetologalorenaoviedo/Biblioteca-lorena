import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/supabase";
import { ajustes } from "@/lib/datos";
import { gs } from "@/lib/formato";
import InformarTransferencia from "./InformarTransferencia";

export const dynamic = "force-dynamic";

export default async function PedidoPagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const sb = db();
  const { data: p } = await sb.from("pedidos").select("*").eq("id", id).maybeSingle();
  if (!p) notFound();
  const { data: items } = await sb.from("pedido_items").select("titulo,precio").eq("pedido_id", id);
  const a = await ajustes();

  return (
    <section className="seccion">
      <div className="contenedor" style={{ maxWidth: 720 }}>
        <p className="eyebrow">Pedido N° {p.numero}</p>
        {p.estado === "pagado" && (<>
          <h1 style={{ fontSize: "2.4rem" }}>¡Pago confirmado!</h1>
          <p className="aviso ok">Tus ebooks ya están habilitados. Ingresá con <b>{p.email}</b> para leerlos o descargarlos.</p>
          <Link href="/mis-ebooks" className="btn" style={{ marginTop: 16 }}>Ir a Mis ebooks</Link>
        </>)}
        {p.estado === "pendiente" && p.metodo === "pagopar" && (<>
          <h1 style={{ fontSize: "2.4rem" }}>Esperando confirmación del pago</h1>
          <p className="aviso">Todavía no recibimos la confirmación de Pagopar. Si ya pagaste, puede demorar unos minutos: recargá esta página. Si no terminaste el pago, podés retomarlo.</p>
          {p.pagopar_hash && <a href={`https://www.pagopar.com/pagos/${p.pagopar_hash}`} className="btn" style={{ marginTop: 16 }}>Retomar el pago</a>}
        </>)}
        {p.estado === "pendiente" && p.metodo === "transferencia" && (<>
          <h1 style={{ fontSize: "2.4rem" }}>Pedido recibido</h1>
          <p>Transferí <b>{gs(p.total)}</b> a esta cuenta. Cuando termines, tocá <b>Ya transferí</b>: me llega el aviso al instante y, apenas veo el pago, tu ebook aparece en “Mis ebooks”.</p>
          <pre className="datos-banco">{a.datos_transferencia}</pre>
          <InformarTransferencia id={p.id} yaInformado={p.comprobante_ref} />
          {a.whatsapp && <p style={{ marginTop: 14, fontSize: ".9rem", color: "var(--suave)" }}>¿Alguna duda? <a target="_blank" rel="noopener" style={{ color: "var(--oro-texto)" }} href={`https://wa.me/${a.whatsapp}?text=${encodeURIComponent(`Hola, tengo una consulta sobre el pedido N° ${p.numero}`)}`}>Escribime por WhatsApp</a></p>}
        </>)}
        {(p.estado === "cancelado" || p.estado === "reversado") && (<>
          <h1 style={{ fontSize: "2.4rem" }}>Pedido {p.estado}</h1>
          <p className="aviso error">Este pedido no está activo. Si creés que es un error, escribinos.</p>
        </>)}
        <div className="panel" style={{ marginTop: 28 }}>
          {(items ?? []).map((i, n) => <div key={n} style={{ display: "flex", justifyContent: "space-between" }}><span>{i.titulo}</span><span>{gs(i.precio)}</span></div>)}
          <hr style={{ border: 0, borderTop: "1px solid var(--linea)" }} />
          <div style={{ display: "flex", justifyContent: "space-between" }}><b>Total</b><b>{gs(p.total)}</b></div>
        </div>
      </div>
    </section>
  );
}
