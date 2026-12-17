"use client";
import Link from "next/link";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { navegador } from "@/lib/supabase-browser";

function Formulario() {
  const params = useSearchParams();
  const volver = params.get("volver") || "/mis-ebooks";
  const errorEnlace = params.get("error") === "enlace";
  const [modo, setModo] = useState<"clave" | "enlace">("clave");
  const [email, setEmail] = useState("");
  const [clave, setClave] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [msg, setMsg] = useState("");
  const [cargando, setCargando] = useState(false);
  const sb = navegador();
  const correo = () => email.trim().toLowerCase();

  async function entrarConClave(e: React.FormEvent) {
    e.preventDefault(); setCargando(true); setMsg("");
    const { error } = await sb.auth.signInWithPassword({ email: correo(), password: clave });
    setCargando(false);
    if (!error) return void (window.location.href = volver);
    if (/confirm/i.test(error.message)) setMsg("Tu cuenta todavía no está confirmada. Revisá tu correo y tocá el enlace de confirmación.");
    else setMsg("Correo o contraseña incorrectos. Si nunca creaste una contraseña, usá “Entrar con un enlace al correo”.");
  }

  async function pedirEnlace(e: React.FormEvent) {
    e.preventDefault(); setCargando(true); setMsg("");
    try { localStorage.setItem("lo-volver", volver); } catch { /* sin almacenamiento */ }
    // Flujo "implicit": el enlace del correo funciona en cualquier navegador o celular.
    const envio = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { error } = await envio.auth.signInWithOtp({ email: correo(), options: { shouldCreateUser: false, emailRedirectTo: window.location.origin } });
    setCargando(false);
    if (error) setMsg(/signups not allowed|not found/i.test(error.message) ? "No encontramos una cuenta con ese correo. Creá tu cuenta primero." : "No pudimos enviar el correo. Esperá un minuto e intentá de nuevo.");
    else setEnviado(true);
  }

  async function verificarCodigo(e: React.FormEvent) {
    e.preventDefault(); setCargando(true); setMsg("");
    const { error } = await sb.auth.verifyOtp({ email: correo(), token: codigo.trim(), type: "email" });
    setCargando(false);
    if (error) setMsg("Código incorrecto o vencido.");
    else window.location.href = volver;
  }

  return (
    <section className="seccion">
      <div className="contenedor" style={{ maxWidth: 460 }}>
        <p className="eyebrow">Acceso</p>
        <h1 className="titulo-pagina">Ingresar</h1>
        {errorEnlace && <p className="aviso error" style={{ marginBottom: 16 }}>Ese enlace ya se usó o venció. Pedí uno nuevo.</p>}

        {modo === "clave" ? (
          <form className="panel" onSubmit={entrarConClave}>
            <label htmlFor="em" style={{ marginTop: 0 }}>Correo electrónico</label>
            <input id="em" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            <label htmlFor="cl">Contraseña</label>
            <input id="cl" type="password" required value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" />
            <button className="btn ancho" style={{ marginTop: 20 }} disabled={cargando}>{cargando ? "Entrando…" : "Ingresar"}</button>
            <button type="button" className="btn sec ancho" style={{ marginTop: 10 }} onClick={() => { setModo("enlace"); setMsg(""); }}>
              Olvidé mi contraseña
            </button>
          </form>
        ) : !enviado ? (
          <form className="panel" onSubmit={pedirEnlace}>
            <p style={{ marginTop: 0 }}>Te enviamos un correo para entrar sin contraseña. Después podés crear una nueva en <b>Mi cuenta</b>.</p>
            <label htmlFor="em2">Correo electrónico</label>
            <input id="em2" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            <button className="btn ancho" style={{ marginTop: 20 }} disabled={cargando}>{cargando ? "Enviando…" : "Enviarme el enlace"}</button>
            <button type="button" className="btn sec ancho" style={{ marginTop: 10 }} onClick={() => { setModo("clave"); setMsg(""); }}>Volver a entrar con contraseña</button>
          </form>
        ) : (
          <form className="panel" onSubmit={verificarCodigo}>
            <p style={{ marginTop: 0 }}>Te enviamos un correo a <b>{correo()}</b> (revisá también Spam o Promociones). <b>Tocá el enlace una sola vez</b>, o si trae un código, escribilo acá:</p>
            <input inputMode="numeric" autoComplete="one-time-code" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Código (si llegó uno)" aria-label="Código" style={{ letterSpacing: ".2em", textAlign: "center" }} />
            <button className="btn ancho" style={{ marginTop: 16 }} disabled={cargando || !codigo}>Ingresar con el código</button>
          </form>
        )}

        {msg && <p className="aviso error" style={{ marginTop: 16 }} role="alert">{msg}</p>}
        <p style={{ textAlign: "center", marginTop: 24 }}>¿Todavía no tenés cuenta? <Link href={`/registro?volver=${encodeURIComponent(volver)}`} style={{ color: "var(--oro-texto)", textDecoration: "underline", textUnderlineOffset: 3 }}>Crear una cuenta</Link></p>
      </div>
    </section>
  );
}
export default function Ingresar() {
  return <Suspense><Formulario /></Suspense>;
}
