"use client";
import { navegador } from "@/lib/supabase-browser";
export default function Salir() {
  return <button className="btn sec chico" onClick={async () => { await navegador().auth.signOut(); window.location.href = "/"; }}>Cerrar sesión</button>;
}
