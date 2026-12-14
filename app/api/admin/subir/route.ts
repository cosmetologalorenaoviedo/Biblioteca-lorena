import { NextResponse } from "next/server";
import { adminOEnull } from "@/lib/auth";
import { db } from "@/lib/supabase";
import { slugify } from "@/lib/formato";

// Entrega un permiso de subida directo al almacenamiento (los PDF grandes no pasan por el servidor).
export async function POST(req: Request) {
  if (!(await adminOEnull())) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
  const { tipo, nombre } = await req.json();
  const bucket = tipo === "pdf" ? "ebooks" : "portadas";
  const ext = String(nombre).split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const ruta = `${Date.now()}-${slugify(String(nombre).replace(/\.[^.]+$/, ""))}.${ext}`;
  const { data, error } = await db().storage.from(bucket).createSignedUploadUrl(ruta);
  if (error || !data) return NextResponse.json({ error: "No se pudo preparar la subida" }, { status: 500 });
  const publica = bucket === "portadas" ? db().storage.from("portadas").getPublicUrl(ruta).data.publicUrl : undefined;
  return NextResponse.json({ bucket, ruta, token: data.token, publica });
}
