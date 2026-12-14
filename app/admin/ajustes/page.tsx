import { ajustes } from "@/lib/datos";
import FormAjustes from "./FormAjustes";
export default async function Ajustes() {
  return (<><h1 style={{ fontSize: "2.2rem" }}>Textos y datos del sitio</h1><FormAjustes a={await ajustes()} /></>);
}
