"use client";
import { useEffect } from "react";

/** Si algo falla en el navegador (por ejemplo, una versión vieja guardada después de una actualización), se recupera solo. */
export default function ErrorPagina({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    const viejo = /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed/i.test(String(error?.message || error));
    try {
      if (viejo && !sessionStorage.getItem("lo-recargado")) { sessionStorage.setItem("lo-recargado", "1"); window.location.reload(); }
    } catch { /* sin almacenamiento */ }
  }, [error]);
  return (
    <section className="seccion"><div className="contenedor" style={{ maxWidth: 560 }}>
      <div className="vacio-ed">
        <h2>Algo no cargó bien</h2>
        <p>Suele pasar después de una actualización del sitio. Tocá el botón para volver a intentar.</p>
        <div className="acciones">
          <button className="btn" onClick={() => { try { sessionStorage.removeItem("lo-recargado"); } catch {} window.location.reload(); }}>Volver a cargar</button>
          <button className="btn sec" onClick={() => reset()}>Reintentar</button>
        </div>
      </div>
    </div></section>
  );
}
