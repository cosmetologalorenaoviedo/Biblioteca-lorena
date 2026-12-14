import { SITIO } from "./formato";

/** Envía el aviso de compra aprobada. Si no hay RESEND_API_KEY, no hace nada (la compradora entra con su correo). */
export async function avisarCompra(email: string, nombre: string, titulos: string[]) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const lista = titulos.map((t) => `<li>${t}</li>`).join("");
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_REMITENTE || "Biblioteca Lorena Oviedo <onboarding@resend.dev>",
      to: [email],
      subject: "Tu compra fue aprobada – Biblioteca Lorena Oviedo",
      html: `<div style="font-family:Georgia,serif;color:#3b322b;max-width:520px">
        <h2 style="font-weight:normal">¡Gracias, ${nombre}!</h2>
        <p>Tu pago fue confirmado. Ya tenés acceso a:</p><ul>${lista}</ul>
        <p><a href="${SITIO}/mis-ebooks" style="background:#3b322b;color:#fff;padding:12px 20px;text-decoration:none;border-radius:4px;display:inline-block">Ir a Mis ebooks</a></p>
        <p style="font-size:13px;color:#8a7b6d">Ingresá con este mismo correo: te enviaremos un código de acceso. Cada copia lleva tus datos como licencia personal.</p>
      </div>`,
    }),
  }).catch(() => {});
}
