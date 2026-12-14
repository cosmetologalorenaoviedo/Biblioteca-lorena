export default function Cargando() {
  return (
    <section className="seccion" aria-busy="true" aria-label="Cargando catálogo">
      <div className="contenedor">
        <div className="esqueleto" style={{ width: 90, height: 12, marginBottom: 16 }} />
        <div className="esqueleto" style={{ width: 260, height: 40, marginBottom: 32 }} />
        <div className="grilla">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i}><div className="esqueleto" style={{ aspectRatio: "3/4", borderRadius: 14 }} /><div className="esqueleto" style={{ height: 16, marginTop: 12, width: "70%" }} /></div>
          ))}
        </div>
      </div>
    </section>
  );
}
