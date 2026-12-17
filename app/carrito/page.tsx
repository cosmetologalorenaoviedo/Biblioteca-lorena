import Checkout from "./Checkout";
import { pagoparConfigurado } from "@/lib/pagopar";
import { usuarioActual } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Si no hay claves de Pagopar cargadas, la tienda ofrece solo transferencia.
// Para comprar hay que tener cuenta: el pedido queda a nombre del correo de la sesión.
export default async function CarritoPagina() {
  const u = await usuarioActual();
  const usuario = u?.email ? { email: u.email, nombre: (u.user_metadata?.nombre as string) || "" } : null;
  return <Checkout pagoparActivo={pagoparConfigurado()} usuario={usuario} />;
}
