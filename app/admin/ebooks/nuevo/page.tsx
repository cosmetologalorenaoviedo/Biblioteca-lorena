import { categorias } from "@/lib/datos";
import FormEbook from "../FormEbook";
export default async function Nuevo() {
  return <FormEbook cats={await categorias()} />;
}
