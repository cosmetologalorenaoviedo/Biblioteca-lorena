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

/** Convierte un celular paraguayo (0981..., +595 981..., 981...) al formato de WhatsApp (595981...). */
export function numeroWhatsApp(tel: string | null | undefined): string | null {
  let d = String(tel ?? "").replace(/\D/g, "");
  if (!d) return null;
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("595")) return d;
  if (d.startsWith("0")) d = d.slice(1);
  if (d.length === 9 && d.startsWith("9")) return "595" + d;
  return d.length >= 10 ? d : null;
}

/** Mensaje para avisar por WhatsApp que la compra fue aprobada. */
export function mensajeAprobado(nombre: string, titulos: string[]): string {
  const limpio = (nombre || "").trim();
  const primer = /[@\d]/.test(limpio) ? "" : limpio.split(/\s+/)[0] || "";
  const lista = titulos.map((t) => `📘 ${t}`).join("\n");
  return `¡Hola${primer ? " " + primer : ""}! 😊\n\nTu pago fue confirmado y ya tenés acceso a:\n${lista}\n\nPara leerlo o descargarlo, entrá acá:\n${SITIO}/mis-ebooks\n\nIniciá sesión con el mismo correo y contraseña que usaste al comprar. Si no recordás la contraseña, tocá "Olvidé mi contraseña".\n\n¡Gracias por tu compra! 💛\nLorena Oviedo`;
}
