import Link from "next/link";
import { ajustes } from "@/lib/datos";

export default async function Pie() {
  let a: Record<string, string> = {};
  try { a = await ajustes(); } catch { /* sin base configurada */ }
  return (
    <footer className="pie">
      <div className="contenedor fila">
        <div>
          <div className="logo">LORENA OVIEDO<small>BIBLIOTECA DIGITAL</small></div>
          <p style={{ marginTop: 12, maxWidth: 360 }}>Ebooks de cosmetología y estética. Material de uso personal: cada copia lleva los datos de su compradora.</p>
        </div>
        <div style={{ display: "grid", gap: 6 }}>
          <Link href="/biblioteca">Biblioteca</Link>
          <Link href="/mis-ebooks">Mis ebooks</Link>
          {a.instagram && <a href={`https://instagram.com/${a.instagram}`} target="_blank" rel="noopener">Instagram @{a.instagram}</a>}
          {a.whatsapp && <a href={`https://wa.me/${a.whatsapp}`} target="_blank" rel="noopener">WhatsApp</a>}
        </div>
      </div>
      <div className="contenedor" style={{ marginTop: 28, fontSize: ".8rem" }}>© {new Date().getFullYear()} Lorena Oviedo · Precios en guaraníes (Gs.)</div>
    </footer>
  );
}
