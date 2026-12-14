"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { navegador } from "@/lib/supabase-browser";
import type { Categoria, Ebook } from "@/lib/tipos";

async function subir(archivo: File, tipo: "portada" | "pdf") {
  const r = await fetch("/api/admin/subir", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tipo, nombre: archivo.name }) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error);
  const { error } = await navegador().storage.from(j.bucket).uploadToSignedUrl(j.ruta, j.token, archivo, { contentType: archivo.type });
  if (error) throw new Error("Error al subir: " + error.message);
  return j as { ruta: string; publica?: string };
}

export default function FormEbook({ cats, ebook }: { cats: Categoria[]; ebook?: Ebook }) {
  const r = useRouter();
  const [msg, setMsg] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [portada, setPortada] = useState(ebook?.portada_url || "");

  async function guardar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setOcupado(true); setMsg("");
    const f = new FormData(ev.currentTarget);
    try {
      let portada_url = portada || null;
      const fp = f.get("portada") as File;
      if (fp?.size) { setMsg("Subiendo portada…"); portada_url = (await subir(fp, "portada")).publica!; }
      let pdf_path: string | undefined;
      const fpdf = f.get("pdf") as File;
      if (fpdf?.size) {
        if (fpdf.type !== "application/pdf") throw new Error("El archivo del ebook debe ser PDF");
        setMsg(`Subiendo PDF (${(fpdf.size / 1048576).toFixed(1)} MB)…`);
        pdf_path = (await subir(fpdf, "pdf")).ruta;
      }
      const datos = {
        id: ebook?.id,
        titulo: f.get("titulo"), subtitulo: f.get("subtitulo"), descripcion: f.get("descripcion"),
        precio: Number(String(f.get("precio")).replace(/\D/g, "")),
        temario: String(f.get("temario") || "").split("\n").map((t) => t.trim()).filter(Boolean),
        publico: f.get("publico"), paginas: f.get("paginas") ? Number(f.get("paginas")) : null,
        categoria_id: f.get("categoria_id") || null, paginas_muestra: Number(f.get("paginas_muestra") || 5),
        publicado: f.get("publicado") === "on", destacado: f.get("destacado") === "on", nuevo: f.get("nuevo") === "on",
        permitir_descarga: f.get("permitir_descarga") === "on",
        portada_url, ...(pdf_path ? { pdf_path } : {}),
      };
      setMsg("Guardando…");
      const res = await fetch("/api/admin/ebooks", { method: ebook ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      const cambioMuestra = pdf_path || (ebook && datos.paginas_muestra !== ebook.paginas_muestra);
      if (cambioMuestra) {
        setMsg("Generando la muestra…");
        const m = await fetch("/api/admin/muestra", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: j.id, pdfNuevo: Boolean(pdf_path) }) });
        if (!m.ok) throw new Error((await m.json()).error);
      }
      setMsg("¡Guardado!");
      r.push("/admin/ebooks"); r.refresh();
    } catch (e) {
      setMsg((e as Error).message);
    } finally { setOcupado(false); }
  }

  async function eliminar() {
    if (!ebook || !confirm("¿Eliminar este ebook? Quienes ya lo compraron perderán el acceso.")) return;
    await fetch("/api/admin/ebooks", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: ebook.id }) });
    r.push("/admin/ebooks"); r.refresh();
  }

  return (
    <form className="panel" onSubmit={guardar}>
      <h1 style={{ fontSize: "2rem" }}>{ebook ? "Editar ebook" : "Nuevo ebook"}</h1>
      <label>Título *</label><input name="titulo" required defaultValue={ebook?.titulo} />
      <label>Subtítulo</label><input name="subtitulo" defaultValue={ebook?.subtitulo ?? ""} />
      <div className="dos">
        <div><label>Precio en guaraníes *</label><input name="precio" required inputMode="numeric" defaultValue={ebook?.precio} placeholder="150000" /></div>
        <div><label>Categoría</label>
          <select name="categoria_id" defaultValue={ebook?.categoria_id ?? ""}><option value="">— Sin categoría —</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select>
        </div>
        <div><label>Número de páginas (se completa solo al subir el PDF)</label><input name="paginas" inputMode="numeric" defaultValue={ebook?.paginas ?? ""} /></div>
        <div><label>Páginas que se ven en la muestra</label><input name="paginas_muestra" inputMode="numeric" defaultValue={ebook?.paginas_muestra ?? 5} /></div>
      </div>
      <label>Descripción *</label><textarea name="descripcion" required defaultValue={ebook?.descripcion} />
      <label>Temario (un tema por línea)</label><textarea name="temario" style={{ minHeight: 160 }} defaultValue={ebook?.temario.join("\n")} />
      <label>¿Para quién es?</label><textarea name="publico" defaultValue={ebook?.publico} style={{ minHeight: 80 }} />

      <div className="dos">
        <div>
          <label>Portada (JPG o PNG, vertical)</label>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {portada && <img src={portada} alt="" style={{ width: 120, borderRadius: 6, marginBottom: 8 }} />}
          <input type="file" name="portada" accept="image/*" />
          {portada && <button type="button" className="btn sec chico" style={{ marginTop: 6 }} onClick={() => setPortada("")}>Quitar portada</button>}
        </div>
        <div>
          <label>Archivo del ebook (PDF) {ebook?.pdf_path ? "— ya cargado, subí otro solo para reemplazarlo" : "*"}</label>
          <input type="file" name="pdf" accept="application/pdf" required={!ebook?.pdf_path} />
        </div>
      </div>

      <div style={{ display: "grid", gap: 10, marginTop: 20 }}>
        <label className="check"><input type="checkbox" name="publicado" defaultChecked={ebook?.publicado ?? false} /> Publicado (visible en la tienda)</label>
        <label className="check"><input type="checkbox" name="destacado" defaultChecked={ebook?.destacado} /> Destacado en la página de inicio</label>
        <label className="check"><input type="checkbox" name="nuevo" defaultChecked={ebook?.nuevo ?? true} /> Mostrar en “Nuevos lanzamientos”</label>
        <label className="check"><input type="checkbox" name="permitir_descarga" defaultChecked={ebook?.permitir_descarga ?? true} /> Permitir descargar el PDF (si no, solo lectura en la plataforma)</label>
      </div>
      {msg && <p className="aviso" style={{ marginTop: 16 }}>{msg}</p>}
      <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
        <button className="btn" disabled={ocupado}>{ocupado ? "Trabajando…" : "Guardar"}</button>
        {ebook && <button type="button" className="btn sec" onClick={eliminar}>Eliminar</button>}
      </div>
    </form>
  );
}
