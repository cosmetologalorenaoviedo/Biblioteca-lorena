"use client";
import { useState } from "react";
import { navegador } from "@/lib/supabase-browser";

const CAMPOS: [string, string, boolean][] = [
  ["frase_bienvenida", "Frase de bienvenida (inicio)", false],
  ["presentacion", "Presentación breve (inicio)", true],
  ["bio_autora", "Sobre la autora", true],
  ["datos_transferencia", "Datos para transferencia bancaria", true],
  ["whatsapp", "WhatsApp (con 595, sin + ni espacios)", false],
  ["instagram", "Usuario de Instagram (sin @)", false],
];

export default function FormAjustes({ a }: { a: Record<string, string> }) {
  const [msg, setMsg] = useState("");
  const [foto, setFoto] = useState(a.foto_autora_url || "");
  async function guardar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault(); setMsg("Guardando…");
    const f = new FormData(ev.currentTarget);
    const datos: Record<string, string> = Object.fromEntries(CAMPOS.map(([k]) => [k, String(f.get(k) || "")]));
    const archivo = f.get("foto") as File;
    if (archivo?.size) {
      const r = await fetch("/api/admin/subir", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tipo: "portada", nombre: archivo.name }) });
      const j = await r.json();
      await navegador().storage.from(j.bucket).uploadToSignedUrl(j.ruta, j.token, archivo);
      datos.foto_autora_url = j.publica; setFoto(j.publica);
    } else datos.foto_autora_url = foto;
    const r = await fetch("/api/admin/ajustes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) });
    setMsg(r.ok ? "¡Guardado! Los cambios ya se ven en el sitio." : "Error al guardar");
  }
  return (
    <form className="panel" onSubmit={guardar}>
      {CAMPOS.map(([k, t, largo]) => (<div key={k}><label>{t}</label>{largo ? <textarea name={k} defaultValue={a[k]} /> : <input name={k} defaultValue={a[k]} />}</div>))}
      <label>Foto de la autora</label>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {foto && <img src={foto} alt="" style={{ width: 120, borderRadius: 8, marginBottom: 8 }} />}
      <input type="file" name="foto" accept="image/*" />
      {msg && <p className="aviso" style={{ marginTop: 16 }}>{msg}</p>}
      <button className="btn" style={{ marginTop: 20 }}>Guardar cambios</button>
    </form>
  );
}
