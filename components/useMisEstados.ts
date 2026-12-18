"use client";
import { useEffect, useState } from "react";

type Estados = { comprados: string[]; pendientes: Record<string, string> };
let cache: Promise<Estados> | null = null;
const vacio: Estados = { comprados: [], pendientes: {} };

/** Estado de compra de cada ebook para la persona que está navegando (se pide una sola vez por página). */
export function useMisEstados() {
  const [e, setE] = useState<Estados | null>(null);
  useEffect(() => {
    cache ??= fetch("/api/mis-estados", { cache: "no-store" }).then((r) => (r.ok ? r.json() : vacio)).catch(() => vacio);
    let vivo = true;
    cache.then((x) => vivo && setE(x));
    const t = setTimeout(() => { cache = null; }, 15000);
    return () => { vivo = false; clearTimeout(t); };
  }, []);
  return e;
}
