"use client";
import { useEffect } from "react";
import { navegador } from "@/lib/supabase-browser";

/**
 * Cuando la compradora toca el enlace del correo, vuelve al sitio con la sesión en la dirección
 * (#access_token=... o ?code=...). Aquí la guardamos y la llevamos a donde quería ir.
 */
export default function SesionDesdeEnlace() {
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const query = new URLSearchParams(window.location.search);
    const access_token = hash.get("access_token");
    const refresh_token = hash.get("refresh_token");
    const code = query.get("code");
    if (!access_token && !code) return;

    const sb = navegador();
    let destino = "/mis-ebooks";
    try { destino = localStorage.getItem("lo-volver") || destino; localStorage.removeItem("lo-volver"); } catch { /* sin almacenamiento */ }

    (async () => {
      const { error } = access_token && refresh_token
        ? await sb.auth.setSession({ access_token, refresh_token })
        : await sb.auth.exchangeCodeForSession(code!);
      if (!error) window.location.replace(destino);
      else window.location.replace("/ingresar?error=enlace");
    })();
  }, []);
  return null;
}
