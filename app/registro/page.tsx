"use client";
import Link from "next/link";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { navegador } from "@/lib/supabase-browser";

function Registro() {
  const volver = useSearchParams().get("volver") || "/biblioteca";
  const [f, setF] = useState({ nombre: "", email: "", clave: "", clave2: "" });
  const [paso, setPaso] = useState<"datos" | "confirmar">("datos");
  const [codigo, setCodigo] = useState("");
  const [msg, setMsg] = useState("");
  const [cargando, setCargando] = useState(false);
  const sb = navegador();
  const cambiar = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  async function crear(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    if (f.clave.length < 8) return setMsg("La contraseña debe tener al menos 8 caracteres.");
    if (f.clave !== f.clave2) return setMsg("Las contraseñas no coinciden.");
    setCargando(true);
    try { localStorage.setItem("lo-volver", volver); } catch { /* sin almacenamiento */ }
    const { data, error } = await sb.auth.signUp({
      email: f.email.trim().toLowerCase(), password: f.clave,
      options: { data: { nombre: f.nombre.trim() }, emailRedirectTo: window.location.origin },
    });
    setCargando(false);
    if (error) return setMsg(/registered|exists/i.test(error.message) ? "Ya existe una cuenta con ese correo. Ingresá o usá “Olvidé mi contraseña”." : "No pudimos crear la cuenta. Revisá los datos e intentá de nuevo.");
    if (data.session) return void (window.location.href = volver);
    // Supabase no avisa si el correo ya existía: en ese caso no llega ningún correo de confirmación.
    if (data.user && (data.user.identities?.length ?? 0) === 0) return setMsg("Ya existe una cuenta con ese correo. Ingresá o usá “Olvidé mi contraseña”.");
    setPaso("confirmar");
  }

  async function confirmar(e: React.FormEvent) {
    e.preventDefault(); setCargando(true); setMsg("");
    const { error } = await sb.auth.verifyOtp({ email: f.email.trim().toLowerCase(), token: codigo.trim(), type: "signup" });
    setCargando(false);
    if (error) setMsg("Código incorrecto o vencido.");
    else window.location.href = volver;
  }

  return (
    <section className="seccion">
      <div className="contenedor" style={{ maxWidth: 480 }}>
        <p className="eyebrow">Nueva cuenta</p>
        <h1 className="titulo-pagina">Crear tu cuenta</h1>
        {paso === "datos" ? (
          <form className="panel" onSubmit={crear}>
            <p style={{ marginTop: 0, color: "var(--suave)", fontSize: ".92rem" }}>Con tu cuenta comprás y encontrás tus ebooks en cualquier momento.</p>
            <label htmlFor="n">Nombre y apellido</label>
            <input id="n" required value={f.nombre} onChange={cambiar("nombre")} autoComplete="name" />
            <label htmlFor="e">Correo electrónico</label>
            <input id="e" type="email" required value={f.email} onChange={cambiar("email")} autoComplete="email" />
            <label htmlFor="c1">Contraseña (mínimo 8 caracteres)</label>
            <input id="c1" type="password" required value={f.clave} onChange={cambiar("clave")} autoComplete="new-password" />
            <label htmlFor="c2">Repetí la contraseña</label>
            <input id="c2" type="password" required value={f.clave2} onChange={cambiar("clave2")} autoComplete="new-password" />
            <button className="btn ancho" style={{ marginTop: 22 }} disabled={cargando}>{cargando ? "Creando…" : "Crear cuenta"}</button>
          </form>
        ) : (
          <form className="panel" onSubmit={confirmar}>
            <h3 style={{ marginTop: 0 }}>Confirmá tu correo</h3>
            <p>Te enviamos un correo a <b>{f.email}</b> (revisá también Spam o Promociones). <b>Tocá el enlace</b> para activar tu cuenta, o si trae un código, escribilo acá:</p>
            <input inputMode="numeric" autoComplete="one-time-code" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Código (si llegó uno)" aria-label="Código" style={{ letterSpacing: ".2em", textAlign: "center" }} />
            <button className="btn ancho" style={{ marginTop: 16 }} disabled={cargando || !codigo}>Confirmar</button>
            <p style={{ fontSize: ".85rem", color: "var(--suave)", marginTop: 14, marginBottom: 0 }}>Una vez confirmada, entrás siempre con tu correo y contraseña.</p>
          </form>
        )}
        {msg && <p className="aviso error" style={{ marginTop: 16 }} role="alert">{msg}</p>}
        <p style={{ textAlign: "center", marginTop: 24 }}>¿Ya tenés cuenta? <Link href={`/ingresar?volver=${encodeURIComponent(volver)}`} style={{ color: "var(--oro-texto)", textDecoration: "underline", textUnderlineOffset: 3 }}>Ingresar</Link></p>
      </div>
    </section>
  );
}
export default function Pagina() {
  return <Suspense><Registro /></Suspense>;
}
