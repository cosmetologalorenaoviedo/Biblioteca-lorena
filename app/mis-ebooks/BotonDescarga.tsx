"use client";
import { useState } from "react";
export default function BotonDescarga({ ebookId }: { ebookId: string }) {
  const [estado, setEstado] = useState("");
  async function descargar() {
    setEstado("Preparando tu copia…");
    const r = await fetch(`/api/descarga/${ebookId}`, { method: "POST" });
    const j = await r.json();
    if (!r.ok) return setEstado(j.error || "Error");
    setEstado("");
    window.location.href = j.enlace;
  }
  return (
    <>
      <button className="btn sec chico" onClick={descargar} disabled={Boolean(estado)}>{estado || "Descargar PDF"}</button>
    </>
  );
}
