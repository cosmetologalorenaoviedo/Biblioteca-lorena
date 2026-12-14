"use client";
import { createContext, useContext, useEffect, useState } from "react";

export type ItemCarrito = { id: string; slug: string; titulo: string; precio: number; portada_url: string | null };
type Ctx = { items: ItemCarrito[]; agregar: (i: ItemCarrito) => void; quitar: (id: string) => void; vaciar: () => void; total: number };
const C = createContext<Ctx | null>(null);
const CLAVE = "lo-carrito";

export function CarritoProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ItemCarrito[]>([]);
  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem(CLAVE) || "[]")); } catch { /* navegador sin almacenamiento */ }
  }, []);
  const guardar = (n: ItemCarrito[]) => {
    setItems(n);
    try { localStorage.setItem(CLAVE, JSON.stringify(n)); } catch { /* ignorar */ }
  };
  const agregar = (i: ItemCarrito) => { if (!items.some((x) => x.id === i.id)) guardar([...items, i]); };
  const quitar = (id: string) => guardar(items.filter((x) => x.id !== id));
  const vaciar = () => guardar([]);
  const total = items.reduce((s, i) => s + i.precio, 0);
  return <C.Provider value={{ items, agregar, quitar, vaciar, total }}>{children}</C.Provider>;
}
export function useCarrito() {
  const c = useContext(C);
  if (!c) throw new Error("CarritoProvider faltante");
  return c;
}
