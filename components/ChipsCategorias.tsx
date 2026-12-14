"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";

/** Filtros en una sola línea, con desplazamiento suave; centra el chip activo al cargar. */
export default function ChipsCategorias({ cats, actual }: { cats: { id: string; slug: string; nombre: string }[]; actual?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const activo = ref.current?.querySelector<HTMLElement>(".chip.activo");
    activo?.scrollIntoView({ block: "nearest", inline: "center", behavior: "auto" });
  }, [actual]);
  return (
    <div className="chips-wrap">
      <div className="chips" ref={ref} role="navigation" aria-label="Categorías">
        <Link href="/biblioteca" scroll={false} className={`chip ${!actual ? "activo" : ""}`} aria-current={!actual ? "page" : undefined}>Todos</Link>
        {cats.map((c) => (
          <Link key={c.id} href={`/biblioteca?cat=${c.slug}`} scroll={false} className={`chip ${actual === c.slug ? "activo" : ""}`} aria-current={actual === c.slug ? "page" : undefined}>
            {c.nombre}
          </Link>
        ))}
      </div>
    </div>
  );
}
