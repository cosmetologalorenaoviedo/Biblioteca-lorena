"use client";
import { useRouter } from "next/navigation";
import { useCarrito, type ItemCarrito } from "./Carrito";

export default function BotonAgregar({ item }: { item: ItemCarrito }) {
  const { agregar, items } = useCarrito();
  const r = useRouter();
  const esta = items.some((i) => i.id === item.id);
  return (
    <>
      <button className="btn" onClick={() => { agregar(item); r.push("/carrito"); }}>
        {esta ? "Ir al carrito" : "Comprar ahora"}
      </button>
      {!esta && <button className="btn sec" onClick={() => agregar(item)}>Agregar al carrito</button>}
    </>
  );
}
