"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * Lector dentro de la plataforma: dibuja cada página como imagen (canvas).
 * Funciona en celulares y dentro del navegador de Instagram, donde los PDF normales no se abren.
 * El enlace al archivo es temporal y se pide al servidor solo con sesión válida.
 */
export default function VisorPdf({ fuente, titulo, marca, volver }: { fuente: string; titulo: string; marca?: string; volver?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [total, setTotal] = useState(0);
  const [listas, setListas] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelado = false;
    (async () => {
      try {
        const r = await fetch(fuente, { cache: "no-store" });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Sin acceso");
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const doc = await pdfjs.getDocument({ url: j.url }).promise;
        if (cancelado) return;
        setTotal(doc.numPages);
        const ancho = Math.min(caja.current!.clientWidth - 24, 900);
        for (let n = 1; n <= doc.numPages && !cancelado; n++) {
          const pag = await doc.getPage(n);
          const base = pag.getViewport({ scale: 1 });
          const escala = (ancho / base.width) * Math.min(window.devicePixelRatio || 1, 2);
          const vp = pag.getViewport({ scale: escala });
          const c = document.createElement("canvas");
          c.width = vp.width; c.height = vp.height;
          c.style.width = ancho + "px";
          c.setAttribute("aria-label", `Página ${n}`);
          c.oncontextmenu = (e) => e.preventDefault();
          caja.current!.appendChild(c);
          await pag.render({ canvasContext: c.getContext("2d")!, viewport: vp }).promise;
          setListas(n);
        }
      } catch (e) {
        setError((e as Error).message);
      }
    })();
    return () => { cancelado = true; };
  }, [fuente]);

  const pct = total ? Math.round((listas / total) * 100) : 0;
  return (
    <div className="lector" onContextMenu={(e) => e.preventDefault()}>
      <div className="barra-l">
        <span className="titulo">{titulo}</span>
        <span style={{ whiteSpace: "nowrap" }} aria-live="polite">
          {error ? "" : !total ? "Abriendo…" : listas < total ? `${listas} de ${total}` : `${total} páginas`}
        </span>
      </div>
      <div className="progreso" aria-hidden><i style={{ width: `${total && listas < total ? pct : 0}%` }} /></div>
      {marca && <p className="nota">{marca}</p>}
      {error ? (
        <div className="fallo">
          <h3 style={{ color: "#F3E9DC" }}>No pudimos abrir el ebook</h3>
          <p style={{ color: "#CDBBA6" }}>{error}</p>
          <Link href={volver ?? "/mis-ebooks"} className="btn oro">Volver</Link>
        </div>
      ) : (
        <>
          {listas === 0 && <div aria-hidden><div className="hoja-cargando" /><div className="hoja-cargando" /></div>}
          <div ref={caja} style={{ padding: "16px 12px 0" }} />
        </>
      )}
    </div>
  );
}
