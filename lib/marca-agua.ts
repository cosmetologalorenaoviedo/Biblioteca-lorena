import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";

/** Deja solo caracteres que la fuente estándar puede dibujar (evita errores con emojis, etc.) */
const limpio = (t: string) => t.replace(/[^\x20-\x7E¡-ÿ]/g, "");

/** Copia personal: nombre, correo, CI y N° de pedido en todas las páginas */
export async function marcarCopia(pdf: Uint8Array, datos: { nombre: string; email: string; documento: string; pedido: number | string }) {
  const doc = await PDFDocument.load(pdf, { ignoreEncryption: true });
  const fuente = await doc.embedFont(StandardFonts.Helvetica);
  const quien = datos.nombre && datos.nombre !== datos.email ? `${datos.nombre} · ` : "";
  const ci = datos.documento && datos.documento !== "-" ? `CI ${datos.documento} · ` : "";
  const linea = limpio(`Licencia personal de ${quien}${ci}${datos.email} · Pedido N° ${datos.pedido}`);
  const diagonal = limpio(`${quien}${datos.email}`);
  for (const p of doc.getPages()) {
    const { width, height } = p.getSize();
    const t = Math.max(6, Math.min(8, width / 80));
    p.drawText(linea, { x: 24, y: 14, size: t, font: fuente, color: rgb(0.45, 0.4, 0.35), opacity: 0.8 });
    const tam = Math.min(width, height) / 22;
    p.drawText(diagonal, {
      x: width * 0.12, y: height * 0.3, size: tam, font: fuente,
      color: rgb(0.6, 0.55, 0.5), opacity: 0.12, rotate: degrees(35),
    });
  }
  doc.setTitle(doc.getTitle() || "Ebook");
  doc.setSubject(linea);
  doc.setProducer("Biblioteca Digital Lorena Oviedo");
  return doc.save();
}

/** Muestra: solo las primeras N páginas y la palabra MUESTRA */
export async function crearMuestra(pdf: Uint8Array, paginas: number) {
  const origen = await PDFDocument.load(pdf, { ignoreEncryption: true });
  const total = origen.getPageCount();
  const n = Math.max(1, Math.min(paginas, total));
  const doc = await PDFDocument.create();
  const copiadas = await doc.copyPages(origen, Array.from({ length: n }, (_, i) => i));
  const fuente = await doc.embedFont(StandardFonts.HelveticaBold);
  for (const p of copiadas) {
    doc.addPage(p);
    const { width, height } = p.getSize();
    p.drawText("MUESTRA", {
      x: width * 0.22, y: height * 0.35, size: Math.min(width, height) / 7, font: fuente,
      color: rgb(0.72, 0.6, 0.42), opacity: 0.15, rotate: degrees(35),
    });
  }
  return { bytes: await doc.save(), totalPaginas: total };
}
