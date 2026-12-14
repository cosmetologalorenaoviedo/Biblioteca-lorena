import { redirect } from "next/navigation";
import { sesion } from "./supabase";

export async function usuarioActual() {
  const sb = await sesion();
  const { data } = await sb.auth.getUser();
  return data.user ?? null;
}

export function esAdminEmail(email?: string | null) {
  if (!email) return false;
  const lista = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return lista.includes(email.toLowerCase());
}

export async function exigirUsuario(volverA = "/mis-ebooks") {
  const u = await usuarioActual();
  if (!u?.email) redirect(`/ingresar?volver=${encodeURIComponent(volverA)}`);
  return u;
}

export async function exigirAdmin() {
  const u = await usuarioActual();
  if (!u?.email) redirect("/ingresar?volver=/admin");
  if (!esAdminEmail(u.email)) redirect("/");
  return u;
}

/** Para rutas API: devuelve el usuario admin o null */
export async function adminOEnull() {
  const u = await usuarioActual();
  return u?.email && esAdminEmail(u.email) ? u : null;
}
