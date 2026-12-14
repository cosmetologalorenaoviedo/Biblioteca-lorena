"use client";
import { useState } from "react";

export default function InformarTransferencia({ id, yaInformado }: { id: string; yaInformado: string | null }) {
  const [ref, setRef] = useState(yaInformado || "");
  const [ok, setOk] = useState(Boolean(yaInformado));
  async function enviar() {
    const r = await fetch(`/api/pedido/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ comprobante_ref: ref }) });
    if (r.ok) setOk(true);
  }
  return (
    <div className="panel" style={{ marginTop: 16 }}>
      <label style={{ marginTop: 0 }}>N° de comprobante o referencia de tu transferencia</label>
      <input value={ref} onChange={(e) => { setRef(e.target.value); setOk(false); }} />
      <button className="btn chico" style={{ marginTop: 12 }} onClick={enviar} disabled={!ref || ok}>{ok ? "Recibido ✓" : "Informar transferencia"}</button>
    </div>
  );
}
