import Link from "next/link";
import { ajustes } from "@/lib/datos";

export default async function Pie() {
  let a: Record<string, string> = {};
  try { a = await ajustes(); } catch { /* sin base configurada */ }
  return (
    <footer className="pie">
      <div className="contenedor rejilla">
        <div className="marca">
          <div className="logo">LORENA OVIEDO<small>BIBLIOTECA DIGITAL</small></div>
          <p style={{ marginTop: 16, maxWidth: 380 }}>Ebooks de cosmetología y estética, escritos con base científica para profesionales y estudiantes.</p>
          <p className="licencia">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>
            <span>Material de uso personal. Cada copia lleva el nombre, la cédula y el correo de su compradora.</span>
          </p>
        </div>
        <div>
          <h4>Tienda</h4>
          <ul>
            <li><Link href="/biblioteca">Biblioteca</Link></li>
            <li><Link href="/mis-ebooks">Mis ebooks</Link></li>
            <li><Link href="/carrito">Carrito</Link></li>
            <li><Link href="/#autora">La autora</Link></li>
          </ul>
        </div>
        <div>
          <h4>Contacto</h4>
          <ul>
            {a.whatsapp && <li><a href={`https://wa.me/${a.whatsapp}`} target="_blank" rel="noopener">WhatsApp</a></li>}
            {a.instagram && <li><a href={`https://instagram.com/${a.instagram}`} target="_blank" rel="noopener">@{a.instagram}</a></li>}
          </ul>
        </div>
      </div>
      <div className="contenedor legal">
        <span>© {new Date().getFullYear()} Lorena Oviedo</span>
        <span>Precios en guaraníes (Gs.)</span>
      </div>
    </footer>
  );
}
