"use client";
import { useEffect, useState } from "react";

function aBytes(b64: string) {
  const p = "=".repeat((4 - (b64.length % 4)) % 4);
  const s = atob((b64 + p).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...s].map((c) => c.charCodeAt(0)));
}

export default function ActivarAvisos() {
  const [estado, setEstado] = useState<"cargando" | "ios" | "no-soporta" | "bloqueado" | "apagado" | "activo">("cargando");
  const [msg, setMsg] = useState("");
  const clave = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "";

  useEffect(() => {
    (async () => {
      const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      const instalada = window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
      if (ios && !instalada) return setEstado("ios");
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !clave) return setEstado("no-soporta");
      if (Notification.permission === "denied") return setEstado("bloqueado");
      const reg = await navigator.serviceWorker.getRegistration("/sw-avisos.js");
      const sub = await reg?.pushManager.getSubscription();
      setEstado(sub && Notification.permission === "granted" ? "activo" : "apagado");
    })().catch(() => setEstado("apagado"));
  }, [clave]);

  async function activar() {
    setMsg("");
    try {
      const permiso = await Notification.requestPermission();
      if (permiso !== "granted") return setEstado(permiso === "denied" ? "bloqueado" : "apagado");
      const reg = await navigator.serviceWorker.register("/sw-avisos.js");
      await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: aBytes(clave) }));
      const r = await fetch("/api/admin/avisos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ suscripcion: sub.toJSON() }) });
      if (!r.ok) throw new Error();
      setEstado("activo");
      await fetch("/api/admin/avisos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prueba: true }) });
      setMsg("Listo. Te mandé una notificación de prueba.");
    } catch { setMsg("No se pudo activar. Probá de nuevo desde Chrome."); }
  }
  async function probar() {
    await fetch("/api/admin/avisos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prueba: true }) });
    setMsg("Notificación de prueba enviada.");
  }

  if (estado === "cargando") return null;
  return (
    <div className={`aviso ${estado === "activo" ? "ok" : ""}`} style={{ marginBottom: 20, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
      <span style={{ flex: "1 1 240px" }}>
        {estado === "activo" && <>🔔 <b style={{ fontWeight: 500 }}>Avisos activados en este celular.</b> Cada compra nueva te llega como notificación.</>}
        {estado === "apagado" && <>🔔 <b style={{ fontWeight: 500 }}>Recibí un aviso en este celular</b> cada vez que alguien compra un ebook.</>}
        {estado === "bloqueado" && <>Las notificaciones están bloqueadas para esta página. Activalas en Chrome: candado junto a la dirección → Permisos → Notificaciones → Permitir.</>}
        {estado === "ios" && <>🔔 <b style={{ fontWeight: 500 }}>En iPhone, los avisos funcionan desde el ícono de la tienda en tu pantalla de inicio.</b><br />1. Abrí esta página en <b style={{ fontWeight: 500 }}>Safari</b>. 2. Tocá <b style={{ fontWeight: 500 }}>Compartir</b> (el cuadrado con la flecha) → <b style={{ fontWeight: 500 }}>Agregar a inicio</b>. 3. Abrí la tienda desde ese ícono, entrá a Ventas y pagos y tocá <b style={{ fontWeight: 500 }}>Activar avisos</b>.</>}
        {estado === "no-soporta" && <>Este navegador no admite avisos. En iPhone actualizá a iOS 16.4 o más nuevo; en Android usá Chrome.</>}
        {msg && <><br /><small>{msg}</small></>}
      </span>
      {estado === "apagado" && <button className="btn chico" onClick={activar}>Activar avisos</button>}
      {estado === "activo" && <button className="btn sec chico" onClick={probar}>Probar</button>}
    </div>
  );
}
