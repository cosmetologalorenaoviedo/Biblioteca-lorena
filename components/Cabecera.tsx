"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCarrito } from "./Carrito";

const IcoLibros = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10v16H5.5A1.5 1.5 0 0 1 4 18.5v-13Z"/><path d="M10 4h4.5A1.5 1.5 0 0 1 16 5.5V20h-6"/><path d="m16 6 3.2-.9a1 1 0 0 1 1.2.7l.6 2.2"/></svg>
);
const IcoCuenta = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1.2-3.6 4-5 7-5s5.8 1.4 7 5"/></svg>
);
const IcoBolsa = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M6 7h12l-1 13H7L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>
);

export default function Cabecera() {
  const { items } = useCarrito();
  const ruta = usePathname() || "/";
  const actual = (p: string) => (ruta === p || ruta.startsWith(p + "/") ? "page" : undefined);
  return (
    <header className="cab">
      <div className="contenedor fila">
        <Link href="/" className="logo" aria-label="Lorena Oviedo, Biblioteca Digital: inicio">
          LORENA OVIEDO<small>BIBLIOTECA DIGITAL</small>
        </Link>
        <nav className="nav" aria-label="Principal">
          <Link href="/biblioteca" className="solo-icono" aria-current={actual("/biblioteca")}>
            <IcoLibros /><span className="texto-nav">Biblioteca</span>
          </Link>
          <Link href="/#autora" className="ocultar-movil">La autora</Link>
          <Link href="/mis-ebooks" className="solo-icono" aria-current={actual("/mis-ebooks")}>
            <IcoCuenta /><span className="texto-nav">Mis ebooks</span>
          </Link>
          <Link href="/carrito" className="carrito-ic solo-icono" aria-current={actual("/carrito")}>
            <IcoBolsa /><span className="texto-nav">Carrito</span>
            {items.length > 0 && <span className="burbuja" aria-label={`${items.length} en el carrito`}>{items.length}</span>}
          </Link>
        </nav>
      </div>
    </header>
  );
}
