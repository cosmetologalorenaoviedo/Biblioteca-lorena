"use client";
import { useRouter } from "next/navigation";

export default function Acciones({ p }: { p: { id: string; estado: string; metodo: string } }) {
  const r = useRouter();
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
      {p.estado === "pagado" && <button className="btn sec chico" onClick={() => hacer("revocar", "¿Retirar el acceso de este pedido (por ejemplo, por reembolso)?")}>Retirar acceso</button>}
    </div>
  );
}
