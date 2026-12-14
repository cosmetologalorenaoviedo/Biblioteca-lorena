"use client";
import Link from "next/link";
import { useCarrito } from "./Carrito";

export default function Cabecera() {
  const { items } = useCarrito();
  return (
    <header className="cab">
      <div className="contenedor fila">
        <Link href="/" className="logo">LORENA OVIEDO<small>BIBLIOTECA DIGITAL</small></Link>
        <nav className="nav">
          <Link href="/biblioteca">Biblioteca</Link>
          <Link href="/#autora" className="ocultar-movil">La autora</Link>
          <Link href="/mis-ebooks">Mis ebooks</Link>
          <Link href="/carrito" className="carrito-ic" aria-label="Carrito">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 7h12l-1 13H7L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>
            {items.length > 0 && <span className="burbuja">{items.length}</span>}
          </Link>
        </nav>
      </div>
    </header>
  );
}
