export type Categoria = { id: string; nombre: string; slug: string; orden: number };
export type Ebook = {
  id: string; slug: string; titulo: string; subtitulo: string | null; descripcion: string;
  precio: number; temario: string[]; publico: string; paginas: number | null;
  categoria_id: string | null; portada_url: string | null; pdf_path: string | null;
  muestra_path: string | null; paginas_muestra: number; permitir_descarga: boolean;
  publicado: boolean; destacado: boolean; nuevo: boolean; created_at: string;
  categorias?: { nombre: string; slug: string } | null;
};
export type Pedido = {
  id: string; numero: number; email: string; nombre: string; telefono: string; documento: string;
  ruc: string | null; razon_social: string | null; metodo: "pagopar" | "transferencia";
  estado: "pendiente" | "pagado" | "cancelado" | "reversado"; total: number;
  pagopar_hash: string | null; forma_pago: string | null; comprobante_ref: string | null;
  verificado_por: string | null; pagado_at: string | null; created_at: string;
};
