// Copia el "worker" del lector de PDF a /public para que funcione en cualquier navegador.
import { copyFileSync, existsSync } from "node:fs";
const origen = "node_modules/pdfjs-dist/build/pdf.worker.min.mjs";
if (existsSync(origen)) {
  copyFileSync(origen, "public/pdf.worker.min.mjs");
  console.log("Lector PDF listo.");
}
