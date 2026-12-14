"use client";
import { useRouter } from "next/navigation";
import { useCarrito, type ItemCarrito } from "./Carrito";

export default function BotonAgregar({ item, compacto }: { item: ItemCarrito; compacto?: boolean }) {
  const { agregar, items } = useCarrito();
  const r = useRouter();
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
