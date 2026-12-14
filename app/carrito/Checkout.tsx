"use client";
import Link from "next/link";
import { useState } from "react";
import { useCarrito } from "@/components/Carrito";
import { gs } from "@/lib/formato";

export default function Checkout({ pagoparActivo }: { pagoparActivo: boolean }) {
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
      <section className="seccion"><div className="contenedor vacio">
        <h2>Tu carrito está vacío</h2><p>Explorá la biblioteca y elegí tu próximo ebook.</p>
        <Link href="/biblioteca" className="btn">Ir a la biblioteca</Link>
      </div></section>
    );

  return (
    <section className="seccion">
      <div className="contenedor" style={{ maxWidth: 760 }}>
        <p className="eyebrow">Compra segura</p>
        <h1 style={{ fontSize: "clamp(2rem,5vw,2.8rem)" }}>Tu carrito</h1>
        <div className="panel" style={{ marginBottom: 24 }}>
          {items.map((i) => (
            <div key={i.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--linea)" }}>
              <div><b style={{ fontWeight: 450, color: "var(--cafe)" }}>{i.titulo}</b><br /><button onClick={() => quitar(i.id)} style={{ background: "none", border: 0, color: "var(--suave)", padding: 0, cursor: "pointer", fontSize: ".85rem" }}>Quitar</button></div>
              <span>{gs(i.precio)}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 14 }}>
            <span>Total</span><b className="precio-g" style={{ fontSize: "1.8rem" }}>{gs(total)}</b>
          </div>
        </div>

        <form className="panel" onSubmit={confirmar}>
          <h3>Tus datos</h3>
          <p style={{ fontSize: ".9rem", color: "var(--suave)" }}>Con este correo vas a ingresar a tus ebooks. Tus datos se imprimen en tu copia como licencia personal.</p>
          <label>Nombre y apellido</label><input name="nombre" required autoComplete="name" />
          <div className="dos">
            <div><label>Correo electrónico</label><input name="email" type="email" required autoComplete="email" /></div>
            <div><label>Celular</label><input name="telefono" type="tel" required placeholder="09xx xxx xxx" autoComplete="tel" /></div>
            <div><label>Cédula de identidad</label><input name="documento" required inputMode="numeric" /></div>
            <div><label>RUC (opcional, para factura)</label><input name="ruc" /></div>
          </div>
          <label>Razón social (opcional)</label><input name="razon_social" />

          <h3 style={{ marginTop: 28 }}>Método de pago</h3>
          {pagoparActivo && (
          <label className={`metodo ${metodo === "pagopar" ? "sel" : ""}`}>
            <input type="radio" checked={metodo === "pagopar"} onChange={() => setMetodo("pagopar")} />
            <span><b style={{ fontWeight: 450, color: "var(--cafe)" }}>Tarjeta, QR o billetera</b><br /><small>Pagás en la plataforma segura de Pagopar (débito, crédito, QR bancario, billeteras). Tu acceso se habilita automáticamente cuando Pagopar confirma el pago.</small></span>
          </label>
          )}
          <label className={`metodo ${metodo === "transferencia" ? "sel" : ""}`}>
            <input type="radio" checked={metodo === "transferencia"} onChange={() => setMetodo("transferencia")} />
            <span><b style={{ fontWeight: 450, color: "var(--cafe)" }}>Transferencia bancaria</b><br /><small>Te mostramos los datos de la cuenta. El acceso se habilita cuando verificamos el depósito.</small></span>
          </label>
          {error && <p className="aviso error" style={{ marginTop: 16 }}>{error}</p>}
          <button className="btn ancho" style={{ marginTop: 24 }} disabled={enviando}>
            {enviando ? "Procesando…" : metodo === "pagopar" ? `Ir a pagar ${gs(total)}` : "Confirmar pedido"}
          </button>
        </form>
      </div>
    </section>
  );
}
