"use client";
import { useMisEstados } from "./useMisEstados";

export default function InsigniaEstado({ id }: { id: string }) {
  const e = useMisEstados();
  if (!e) return null;
  if (e.comprados.includes(id)) return <span className="etiqueta tuya">✓ Ya es tuyo</span>;
  if (e.pendientes[id]) return <span className="etiqueta revision">Pago en revisión</span>;
  return null;
}
