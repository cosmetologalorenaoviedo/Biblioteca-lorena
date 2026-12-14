import { categorias } from "@/lib/datos";
import EditorCategorias from "./EditorCategorias";
export default async function Cats() {
  return (<><h1 style={{ fontSize: "2.2rem" }}>Categorías</h1><EditorCategorias inicial={await categorias()} /></>);
}
