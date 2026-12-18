"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Acciones({ p, whatsapp, mensaje }: { p: { id: string; estado: string; metodo: string }; whatsapp?: string | null; mensaje?: string }) {
  const r = useRouter();
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => { try { await navigator.clipboard.writeText(mensaje || ""); setCopiado(true); setTimeout(() => setCopiado(false), 2500); } catch { prompt("Copiá el mensaje:", mensaje || ""); } };
  const hacer = async (accion: string, pregunta: string) => {
    if (!confirm(pregunta)) return;
    const res = await fetch("/api/admin/pedidos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id, accion }) });
    if (!res.ok) alert((await res.json()).error);
    r.refresh();
  };
  return (
    <div style={{ display: "grid", gap: 6 }}>
      {p.estado === "pendiente" && p.metodo === "transferencia" && (
        <button className="btn oro chico" onClick={() => hacer("aprobar", "¿Confirmás que el dinero YA está acreditado en tu cuenta? Se habilitará el acceso.")}>Aprobar transferencia</button>
      )}
      {p.estado === "pendiente" && p.metodo === "pagopar" && (
        <button className="btn sec chico" onClick={() => hacer("consultar", "¿Consultar el estado a Pagopar?")}>Consultar a Pagopar</button>
      )}
      {p.estado === "pendiente" && <button className="btn sec chico" onClick={() => hacer("cancelar", "¿Cancelar este pedido?")}>Cancelar</button>}
      {p.estado === "pagado" && whatsapp && (
        <a className="btn oro chico" href={whatsapp} target="_blank" rel="noopener" style={{ background: "#1F7A4D", borderColor: "#1F7A4D" }}>Avisar por WhatsApp</a>
      )}
      {p.estado === "pagado" && mensaje && <button className="btn sec chico" onClick={copiar}>{copiado ? "Copiado ✓" : "Copiar mensaje"}</button>}
      {p.estado === "pagado" && <button className="btn sec chico" onClick={() => hacer("revocar", "¿Retirar el acceso de este pedido (por ejemplo, por reembolso)?")}>Retirar acceso</button>}
    </div>
  );
}
