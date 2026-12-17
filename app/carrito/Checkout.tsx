"use client";
import Link from "next/link";
import { useState } from "react";
import { useCarrito } from "@/components/Carrito";
import { gs } from "@/lib/formato";

export default function Checkout({ pagoparActivo, usuario }: { pagoparActivo: boolean; usuario: { email: string; nombre: string } | null }) {
  const { items, quitar, total, vaciar } = useCarrito();
  const [metodo, setMetodo] = useState<"pagopar" | "transferencia">(pagoparActivo ? "pagopar" : "transferencia");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  async function confirmar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setError(""); setEnviando(true);
    const f = new FormData(ev.currentTarget);
    try {
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ebooks: items.map((i) => i.id),
          metodo,
          comprador: Object.fromEntries(["nombre", "email", "telefono", "documento", "ruc", "razon_social"].map((k) => [k, String(f.get(k) || "").trim()])),
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "No se pudo crear el pedido");
      vaciar();
      window.location.href = j.redirigir; // Pagopar o la página del pedido
    } catch (e) {
      setError((e as Error).message);
      setEnviando(false);
    }
  }

  if (!items.length)
    return (
      <section className="seccion"><div className="contenedor" style={{ maxWidth: 680 }}>
        <div className="vacio-ed">
          <h2>Tu carrito está vacío</h2>
          <p>Explorá la biblioteca y elegí tu próximo ebook.</p>
          <div className="acciones"><Link href="/biblioteca" className="btn">Ir a la biblioteca</Link></div>
        </div>
      </div></section>
    );

  return (
    <section className="seccion">
      <div className="contenedor" style={{ maxWidth: 760 }}>
        <p className="eyebrow">Compra segura</p>
        <h1 className="titulo-pagina">Tu carrito</h1>
        <div className="pasos" aria-label="Pasos de la compra">
          <span className="on"><b>1</b> Tus datos</span><span>·</span>
          <span><b>2</b> Pago</span><span>·</span>
          <span><b>3</b> Acceso a tus ebooks</span>
        </div>
        <div className="panel" style={{ marginBottom: 20 }}>
          {items.map((i) => (
            <div key={i.id} className="linea-total">
              <div>
                <b style={{ fontWeight: 450, color: "var(--cafe)", fontFamily: "var(--serif)", fontSize: "1.2rem" }}>{i.titulo}</b><br />
                <button type="button" onClick={() => quitar(i.id)} style={{ background: "none", border: 0, color: "var(--suave)", padding: "6px 0", minHeight: 36, cursor: "pointer", fontSize: ".85rem", textDecoration: "underline", textUnderlineOffset: 3 }}>Quitar</button>
              </div>
              <span style={{ whiteSpace: "nowrap" }}>{gs(i.precio)}</span>
            </div>
          ))}
          <div className="linea-total" style={{ paddingTop: 16 }}>
            <span className="eyebrow" style={{ margin: 0 }}>Total</span><b className="precio-g" style={{ fontSize: "1.9rem", fontWeight: 500 }}>{gs(total)}</b>
          </div>
        </div>

        {!usuario ? (
          <div className="panel" style={{ textAlign: "center" }}>
            <h3 style={{ marginTop: 0 }}>Para comprar, ingresá a tu cuenta</h3>
            <p style={{ color: "var(--suave)" }}>Tu cuenta guarda tus ebooks para que los leas cuando quieras. Crearla lleva un minuto.</p>
            <div style={{ display: "grid", gap: 10 }}>
              <Link href="/registro?volver=/carrito" className="btn ancho">Crear mi cuenta</Link>
              <Link href="/ingresar?volver=/carrito" className="btn sec ancho">Ya tengo cuenta · Ingresar</Link>
            </div>
          </div>
        ) : (
        <form className="panel" onSubmit={confirmar}>
          <h3>Tus datos</h3>
          <p style={{ fontSize: ".9rem", color: "var(--suave)", marginBottom: 0 }}>Con este correo vas a ingresar a tus ebooks. Tus datos se imprimen en tu copia como licencia personal.</p>
          <label>Nombre y apellido</label><input name="nombre" required autoComplete="name" defaultValue={usuario.nombre} />
          <div className="dos">
            <div><label>Correo de tu cuenta</label><input name="email" type="email" value={usuario.email} readOnly style={{ background: "var(--marfil)" }} /></div>
            <div><label>Celular</label><input name="telefono" type="tel" required placeholder="09xx xxx xxx" autoComplete="tel" /></div>
            <div><label>Cédula de identidad</label><input name="documento" required inputMode="numeric" /></div>
            <div><label>RUC (opcional, para factura)</label><input name="ruc" /></div>
          </div>
          <label>Razón social (opcional)</label><input name="razon_social" />

          <h3 style={{ marginTop: 28 }}>Método de pago</h3>
          {pagoparActivo && (
          <label className={`metodo ${metodo === "pagopar" ? "sel" : ""}`}>
            <input type="radio" checked={metodo === "pagopar"} onChange={() => setMetodo("pagopar")} />
            <span><b style={{ fontWeight: 450, color: "var(--cafe)", fontSize: "1.02rem" }}>Tarjeta, QR o billetera</b><br /><small>Pagás en la plataforma segura de Pagopar (débito, crédito, QR bancario, billeteras). Tu acceso se habilita automáticamente cuando Pagopar confirma el pago.</small></span>
          </label>
          )}
          <label className={`metodo ${metodo === "transferencia" ? "sel" : ""}`}>
            <input type="radio" checked={metodo === "transferencia"} onChange={() => setMetodo("transferencia")} />
            <span><b style={{ fontWeight: 450, color: "var(--cafe)", fontSize: "1.02rem" }}>Transferencia bancaria</b><br /><small>Te mostramos los datos de la cuenta. El acceso se habilita cuando verificamos el depósito.</small></span>
          </label>
          {error && <p className="aviso error" style={{ marginTop: 16 }}>{error}</p>}
          <button className="btn ancho" style={{ marginTop: 24, minHeight: 54 }} disabled={enviando}>
            {enviando ? "Procesando…" : metodo === "pagopar" ? `Ir a pagar ${gs(total)}` : "Confirmar pedido"}
          </button>
          <p style={{ textAlign: "center", fontSize: ".8rem", color: "var(--suave)", margin: "12px 0 0" }}>Tus datos se usan solo para tu pedido y tu licencia personal.</p>
        </form>
        )}
      </div>
    </section>
  );
}
