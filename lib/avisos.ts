import webpush from "web-push";
import { db } from "./supabase";

let listo = false;
function configurar() {
  if (listo) return true;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return false;
  webpush.setVapidDetails("mailto:loreoviedovera97@gmail.com", pub, priv);
  return (listo = true);
}

/** Manda una notificación al celular de la administradora (a todos los dispositivos donde activó los avisos). Nunca hace fallar la compra. */
export async function avisarAdmin(titulo: string, texto: string, url = "/admin/pedidos") {
  try {
    if (!configurar()) return;
    const sb = db();
    const { data } = await sb.from("push_suscripciones").select("endpoint,datos");
    const carga = JSON.stringify({ titulo, texto, url });
    await Promise.all((data ?? []).map(async (s) => {
      try {
        await webpush.sendNotification(s.datos as webpush.PushSubscription, carga, { TTL: 86400, urgency: "high" });
      } catch (e) {
        const st = (e as { statusCode?: number }).statusCode;
        if (st === 404 || st === 410) await sb.from("push_suscripciones").delete().eq("endpoint", s.endpoint);
      }
    }));
  } catch { /* sin aviso, la compra sigue */ }
}
