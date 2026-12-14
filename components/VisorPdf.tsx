"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Lector dentro de la plataforma: dibuja cada página como imagen (canvas).
 * Funciona en celulares y dentro del navegador de Instagram, donde los PDF normales no se abren.
 * El enlace al archivo es temporal y se pide al servidor solo con sesión válida.
 */
export default function VisorPdf({ fuente, titulo, marca }: { fuente: string; titulo: string; marca?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [estado, setEstado] = useState("Cargando…");
  const [paginas, setPaginas] = useState(0);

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
        setPaginas(doc.numPages);
        const ancho = Math.min(caja.current!.clientWidth, 900);
        for (let n = 1; n <= doc.numPages && !cancelado; n++) {
          const pag = await doc.getPage(n);
          const base = pag.getViewport({ scale: 1 });
          const escala = (ancho / base.width) * Math.min(window.devicePixelRatio || 1, 2);
          const vp = pag.getViewport({ scale: escala });
          const c = document.createElement("canvas");
          c.width = vp.width; c.height = vp.height;
          c.style.width = ancho + "px";
          c.oncontextmenu = (e) => e.preventDefault();
          caja.current!.appendChild(c);
          await pag.render({ canvasContext: c.getContext("2d")!, viewport: vp }).promise;
          setEstado(`Página ${n} de ${doc.numPages}`);
        }
        setEstado("");
      } catch (e) {
        setEstado((e as Error).message);
      }
    })();
    return () => { cancelado = true; };
  }, [fuente]);

  return (
    <div className="lector" onContextMenu={(e) => e.preventDefault()}>
      <div className="barra-l">
        <span style={{ fontFamily: "var(--serif)", fontSize: "1.1rem" }}>{titulo}</span>
        <span>{estado || `${paginas} páginas`}</span>
      </div>
      {marca && <p style={{ color: "#bfae9b", textAlign: "center", fontSize: ".8rem", margin: "8px 16px" }}>{marca}</p>}
      <div ref={caja} style={{ padding: "12px" }} />
    </div>
  );
}
