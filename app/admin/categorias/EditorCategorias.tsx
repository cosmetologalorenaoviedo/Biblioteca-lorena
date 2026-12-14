"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Categoria } from "@/lib/tipos";

export default function EditorCategorias({ inicial }: { inicial: Categoria[] }) {
  const r = useRouter();
  const [nombre, setNombre] = useState("");
  const llamar = async (method: string, body: object) => {
    const res = await fetch("/api/admin/categorias", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) alert((await res.json()).error);
    r.refresh();
  };
  return (
    <div className="panel">
      <form onSubmit={(e) => { e.preventDefault(); llamar("POST", { nombre }); setNombre(""); }} style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <input placeholder="Nueva categoría" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
        <button className="btn">Agregar</button>
      </form>
      {inicial.map((c) => (
        <div key={c.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--linea)" }}>
          <input defaultValue={c.nombre} onBlur={(e) => e.target.value !== c.nombre && llamar("PUT", { id: c.id, nombre: e.target.value })} />
          <input defaultValue={c.orden} style={{ width: 80 }} inputMode="numeric" title="Orden" onBlur={(e) => Number(e.target.value) !== c.orden && llamar("PUT", { id: c.id, orden: Number(e.target.value) })} />
          <button className="btn sec chico" onClick={() => confirm(`¿Eliminar “${c.nombre}”? Los ebooks quedan sin categoría.`) && llamar("DELETE", { id: c.id })}>Eliminar</button>
        </div>
      ))}
      <p style={{ fontSize: ".85rem", color: "var(--suave)", marginTop: 12 }}>Los cambios se guardan al salir de cada casilla. El número define el orden.</p>
    </div>
  );
}
