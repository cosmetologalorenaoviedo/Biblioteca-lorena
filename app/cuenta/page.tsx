import Link from "next/link";
import { exigirUsuario, esAdminEmail } from "@/lib/auth";
import CambiarClave from "./CambiarClave";
import Salir from "../mis-ebooks/Salir";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mi cuenta" };

export default async function Cuenta() {
  const u = await exigirUsuario("/cuenta");
  const nombre = (u.user_metadata?.nombre as string) || "";
  return (
    <section className="seccion">
      <div className="contenedor" style={{ maxWidth: 520 }}>
        <p className="eyebrow">{u.email}</p>
        <h1 className="titulo-pagina">Mi cuenta</h1>
        {nombre && <p>Hola, {nombre}.</p>}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "8px 0 24px" }}>
          <Link href="/mis-ebooks" className="btn chico">Mis ebooks</Link>
          {esAdminEmail(u.email) && <Link href="/admin" className="btn chico oro">Panel de administración</Link>}
          <Salir />
        </div>
        <CambiarClave />
      </div>
    </section>
  );
}
