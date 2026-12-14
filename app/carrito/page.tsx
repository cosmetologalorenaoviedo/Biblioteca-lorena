import Checkout from "./Checkout";
import { pagoparConfigurado } from "@/lib/pagopar";

export const dynamic = "force-dynamic";

// Si no hay claves de Pagopar cargadas, la tienda ofrece solo transferencia.
export default function CarritoPagina() {
  return <Checkout pagoparActivo={pagoparConfigurado()} />;
}
