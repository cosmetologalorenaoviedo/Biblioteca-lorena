"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCarrito, type ItemCarrito } from "./Carrito";
import { useMisEstados } from "./useMisEstados";

export default function BotonAgregar({ item, compacto }: { item: ItemCarrito; compacto?: boolean }) {
  const { agregar, items } = useCarrito();
  const r = useRouter();
  const est = useMisEstados();
  if (est?.comprados.includes(item.id))
    return compacto ? <Link href={`/leer/${item.id}`} className="btn">Leer ahora</Link> : (
      <>
        <Link href={`/leer/${item.id}`} className="btn">Leer ahora</Link>
        <Link href="/mis-ebooks" className="btn sec">Ir a Mis ebooks</Link>
        <span className="aviso ok" style={{ padding: "8px 14px" }} role="status">✓ Este ebook ya es tuyo</span>
      </>
    );
  const pend = est?.pendientes[item.id];
  if (pend)
    return compacto ? <Link href={`/pedido/${pend}`} className="btn sec">Ver mi pedido</Link> : (
      <>
        <Link href={`/pedido/${pend}`} className="btn sec">Ver mi pedido</Link>
        <span className="aviso" style={{ padding: "8px 14px" }} role="status">Tu pago está en revisión. Apenas se apruebe, aparece en Mis ebooks.</span>
      </>
    );
  const esta = items.some((i) => i.id === item.id);
  const comprar = () => { agregar(item); r.push("/carrito"); };
  if (compacto) return <button className="btn" onClick={comprar}>{esta ? "Ir al carrito" : "Comprar"}</button>;
  return (
    <>
      <button className="btn" onClick={comprar}>{esta ? "Ir al carrito" : "Comprar ahora"}</button>
      {!esta && <button className="btn sec" onClick={() => agregar(item)}>Agregar al carrito</button>}
      {esta && <span className="aviso ok" style={{ padding: "8px 14px" }} role="status">✓ En tu carrito</span>}
    </>
  );
}
