/**
 * Integración con Pagopar (upay) – pasarela paraguaya.
 * Documentación: soporte.pagopar.com → "API - Integración de medios de pagos".
 * Un pedido SOLO se marca como pagado cuando Pagopar lo confirma (aviso firmado + consulta).
 */
import { createHash } from "node:crypto";

const API = "https://api.pagopar.com/api";
const sha1 = (t: string) => createHash("sha1").update(t).digest("hex");
const priv = () => process.env.PAGOPAR_PRIVATE_KEY || "";
const pub = () => process.env.PAGOPAR_PUBLIC_KEY || "";

export const pagoparConfigurado = () => Boolean(priv() && pub());

type Comprador = { nombre: string; email: string; telefono: string; documento: string; ruc?: string | null; razon_social?: string | null };
type Item = { id: string; titulo: string; precio: number; portada_url?: string | null; categoria?: string };

export async function iniciarTransaccion(idPedido: string, total: number, comprador: Comprador, items: Item[]) {
  // Fórmula oficial: sha1(clave_privada + id_pedido + monto como número)
  const token = sha1(priv() + idPedido + String(parseFloat(String(total))));
  const vence = new Date(Date.now() + 48 * 3600 * 1000);
  const cuerpo = {
    token,
    public_key: pub(),
    monto_total: total,
    tipo_pedido: "VENTA-COMERCIO",
    id_pedido_comercio: idPedido,
    descripcion_resumen: "Ebooks – Biblioteca Lorena Oviedo",
    fecha_maxima_pago: vence.toISOString().slice(0, 19).replace("T", " "),
    comprador: {
      ruc: comprador.ruc || "",
      email: comprador.email,
      ciudad: null,
      nombre: comprador.nombre,
      telefono: comprador.telefono,
      direccion: "",
      documento: comprador.documento,
      coordenadas: "",
      razon_social: comprador.razon_social || comprador.nombre,
      tipo_documento: "CI",
      direccion_referencia: null,
    },
    compras_items: items.map((i) => ({
      ciudad: "1",
      nombre: i.titulo,
      cantidad: 1,
      categoria: "909", // categoría "productos digitales/servicios": confirmar con Pagopar al habilitar la cuenta
      public_key: pub(),
      url_imagen: i.portada_url || "",
      descripcion: i.titulo,
      id_producto: i.id,
      precio_total: i.precio,
      vendedor_telefono: "",
      vendedor_direccion: "",
      vendedor_direccion_referencia: "",
      vendedor_direccion_coordenadas: "",
    })),
  };
  const r = await fetch(`${API}/comercios/2.0/iniciar-transaccion`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
    cache: "no-store",
  });
  const j = await r.json().catch(() => null);
  if (!j?.respuesta) throw new Error("Pagopar rechazó el pedido: " + JSON.stringify(j?.resultado ?? j));
  const hash: string = j.resultado[0].data;
  return { hash, numero: String(j.resultado[0].pedido ?? ""), url: `https://www.pagopar.com/pagos/${hash}` };
}

/** Verifica la firma del aviso que envía Pagopar: sha1(clave_privada + hash_pedido) */
export function avisoValido(hashPedido: string, token: string) {
  return Boolean(priv()) && sha1(priv() + hashPedido) === token;
}

/** Consulta a Pagopar el estado real de un pedido */
export async function consultarPedido(hashPedido: string) {
  const r = await fetch(`${API}/pedidos/1.1/traer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ hash_pedido: hashPedido, token: sha1(priv() + "CONSULTA"), token_publico: pub() }),
    cache: "no-store",
  });
  const j = await r.json().catch(() => null);
  if (!j?.respuesta) return null;
  const d = j.resultado?.[0];
  return d
    ? { pagado: Boolean(d.pagado), cancelado: Boolean(d.cancelado), forma_pago: d.forma_pago as string | undefined, numero: String(d.numero_pedido ?? "") }
    : null;
}
