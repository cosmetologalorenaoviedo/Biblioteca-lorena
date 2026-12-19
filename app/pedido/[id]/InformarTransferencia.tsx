"use client";
import { useState } from "react";

export default function InformarTransferencia({ id, yaInformado }: { id: string; yaInformado: string | null }) {
  const [ok, setOk] = useState(Boolean(yaInformado));
  const [env, setEnv] = useState(false);
  async function enviar() {
    setEnv(true);
    const r = await fetch(`/api/pedido/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    setEnv(false);
    if (r.ok) setOk(true);
  }
  if (ok)
    return <p className="aviso ok" style={{ marginTop: 16 }} role="status">✓ Listo, ya le avisamos a Lorena. Apenas vea tu pago, tu ebook aparece en “Mis ebooks”. No hace falta que mandes comprobante.</p>;
  return (
    <button className="btn" style={{ marginTop: 16, width: "100%" }} onClick={enviar} disabled={env}>
      {env ? "Avisando…" : "Ya transferí ✓"}
    </button>
  );
}
