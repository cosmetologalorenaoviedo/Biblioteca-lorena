export function gs(monto: number) {
  return "Gs. " + Math.round(monto).toLocaleString("es-PY").replace(/,/g, ".");
}
export function slugify(t: string) {
  return t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
export function fecha(iso: string) {
  return new Date(iso).toLocaleString("es-PY", {
    timeZone: "America/Asuncion",
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}
export const SITIO = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
