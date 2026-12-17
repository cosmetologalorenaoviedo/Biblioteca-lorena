"use client";
import { useState } from "react";
import { navegador } from "@/lib/supabase-browser";

export default function CambiarClave() {
  const [c1, setC1] = useState(""); const [c2, setC2] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [cargando, setCargando] = useState(false);
  async function guardar(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    if (c1.length < 8) return setMsg({ ok: false, t: "Mínimo 8 caracteres." });
    if (c1 !== c2) return setMsg({ ok: false, t: "Las contraseñas no coinciden." });
    setCargando(true);
    const { error } = await navegador().auth.updateUser({ password: c1 });
    setCargando(false);
    if (error) setMsg({ ok: false, t: /different|same/i.test(error.message) ? "La nueva contraseña debe ser distinta a la anterior." : "No se pudo guardar. Intentá de nuevo." });
    else { setMsg({ ok: true, t: "¡Listo! Desde ahora entrás con tu correo y esta contraseña." }); setC1(""); setC2(""); }
  }
  return (
    <form className="panel" onSubmit={guardar}>
      <h3 style={{ marginTop: 0 }}>Crear o cambiar contraseña</h3>
      <label htmlFor="n1">Nueva contraseña (mínimo 8 caracteres)</label>
      <input id="n1" type="password" value={c1} onChange={(e) => setC1(e.target.value)} autoComplete="new-password" required />
      <label htmlFor="n2">Repetila</label>
      <input id="n2" type="password" value={c2} onChange={(e) => setC2(e.target.value)} autoComplete="new-password" required />
      <button className="btn ancho" style={{ marginTop: 18 }} disabled={cargando}>{cargando ? "Guardando…" : "Guardar contraseña"}</button>
      {msg && <p className={`aviso ${msg.ok ? "ok" : "error"}`} style={{ marginTop: 14 }} role="status">{msg.t}</p>}
    </form>
  );
}
