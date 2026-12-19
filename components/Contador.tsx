"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Cuenta visitas de forma anónima: un número al azar guardado en este navegador, sin nombre ni correo.
function idVisitante() {
  try {
    let v = localStorage.getItem("lo-visitante");
    if (!v) { v = crypto.randomUUID?.() || String(Math.random()).slice(2) + Date.now(); localStorage.setItem("lo-visitante", v); }
    return v;
  } catch { return "sin-almacenamiento"; }
}
function origen() {
  const ua = navigator.userAgent, r = document.referrer;
  try { const o = sessionStorage.getItem("lo-origen"); if (o) return o; } catch {}
  let o = "directo";
  if (/Instagram/i.test(ua) || /instagram\./i.test(r)) o = "instagram";
  else if (/FBAN|FBAV|FB_IAB/i.test(ua) || /facebook\.|fb\./i.test(r)) o = "facebook";
  else if (/WhatsApp/i.test(ua) || /whatsapp/i.test(r)) o = "whatsapp";
  else if (/tiktok/i.test(ua) || /tiktok\./i.test(r)) o = "tiktok";
  else if (/google\./i.test(r)) o = "google";
  else if (r && !r.includes(location.host)) o = "otro sitio";
  try { sessionStorage.setItem("lo-origen", o); } catch {}
  return o;
}

export default function Contador() {
  const ruta = usePathname() || "/";
  useEffect(() => {
    if (ruta.startsWith("/admin") || ruta.startsWith("/api")) return;
    const datos = JSON.stringify({ v: idVisitante(), ruta, origen: origen(), celular: /Mobi|Android|iPhone/i.test(navigator.userAgent) });
    try {
      if (!navigator.sendBeacon?.("/api/visita", new Blob([datos], { type: "application/json" })))
        fetch("/api/visita", { method: "POST", body: datos, keepalive: true, headers: { "Content-Type": "application/json" } });
    } catch {}
  }, [ruta]);
  return null;
}
