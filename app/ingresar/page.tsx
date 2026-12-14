"use client";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { navegador } from "@/lib/supabase-browser";

function Formulario() {
  const params = useSearchParams();
  const volver = params.get("volver") || "/mis-ebooks";
  const errorEnlace = params.get("error") === "enlace";
  const [email, setEmail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [paso, setPaso] = useState<"email" | "codigo">("email");
  const [msg, setMsg] = useState("");
  const [cargando, setCargando] = useState(false);
  const sb = navegador();

  async function pedirCodigo(e: React.FormEvent) {
    e.preventDefault(); setCargando(true); setMsg("");
    try { localStorage.setItem("lo-volver", volver); } catch { /* sin almacenamiento */ }
    // Envío con flujo "implicit": el enlace del correo funciona en cualquier navegador o celular.
    const envio = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { error } = await envio.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { shouldCreateUser: true, emailRedirectTo: window.location.origin },
    });
    setCargando(false);
    if (error) setMsg("No pudimos enviar el código. Revisá el correo e intentá de nuevo.");
    else setPaso("codigo");
  }
  async function verificar(e: React.FormEvent) {
    e.preventDefault(); setCargando(true); setMsg("");
    const { error } = await sb.auth.verifyOtp({ email: email.trim().toLowerCase(), token: codigo.trim(), type: "email" });
    setCargando(false);
    if (error) setMsg("Código incorrecto o vencido.");
    else window.location.href = volver;
  }

  return (
    <section className="seccion">
      <div className="contenedor" style={{ maxWidth: 460 }}>
        <p className="eyebrow">Acceso privado</p>
        <h1 style={{ fontSize: "2.4rem" }}>Ingresar</h1>
        <p>Sin contraseñas: te enviamos un correo para entrar. Usá el mismo correo con el que compraste.</p>
        {errorEnlace && <p className="aviso error">Ese enlace ya se usó o venció. Pedí uno nuevo.</p>}
        {paso === "email" ? (
          <form className="panel" onSubmit={pedirCodigo}>
            <label style={{ marginTop: 0 }}>Correo electrónico</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            <button className="btn ancho" style={{ marginTop: 16 }} disabled={cargando}>{cargando ? "Enviando…" : "Enviarme el código"}</button>
          </form>
        ) : (
          <form className="panel" onSubmit={verificar}>
            <p style={{ marginTop: 0 }}>Te enviamos un correo a <b>{email}</b> (revisá también Spam/Promociones). <b>Tocá el enlace del correo</b> o, si trae un código, escribilo acá:</p>
            <input inputMode="numeric" autoComplete="one-time-code" required value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Código de 6 dígitos" style={{ letterSpacing: ".3em", fontSize: "1.2rem", textAlign: "center" }} />
            <button className="btn ancho" style={{ marginTop: 16 }} disabled={cargando}>{cargando ? "Verificando…" : "Ingresar"}</button>
            <button type="button" className="btn sec ancho" style={{ marginTop: 8 }} onClick={() => setPaso("email")}>Usar otro correo</button>
          </form>
        )}
        {msg && <p className="aviso error" style={{ marginTop: 16 }}>{msg}</p>}
      </div>
    </section>
  );
}
export default function Ingresar() {
  return <Suspense><Formulario /></Suspense>;
}
