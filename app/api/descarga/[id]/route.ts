import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { usuarioActual } from "@/lib/auth";
import { db } from "@/lib/supabase";

// Crea un enlace de descarga INDIVIDUAL: vence en 15 minutos y sirve como máximo 3 veces.
export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await usuarioActual();
  if (!u?.email) return NextResponse.json({ error: "Ingresá con tu correo" }, { status: 401 });
  const sb = db();
  const { data: a } = await sb.from("accesos").select("id,ebooks(permitir_descarga)").eq("email", u.email.toLowerCase()).eq("ebook_id", id).eq("activo", true).maybeSingle();
  if (!a) return NextResponse.json({ error: "No tenés acceso" }, { status: 403 });
  if (!(a.ebooks as unknown as { permitir_descarga: boolean })?.permitir_descarga)
    return NextResponse.json({ error: "Este ebook se lee solo dentro de la plataforma" }, { status: 403 });
  const token = randomBytes(24).toString("base64url");
  await sb.from("enlaces_descarga").insert({ token, acceso_id: a.id, expira_at: new Date(Date.now() + 15 * 60000).toISOString(), max_usos: 3 });
  return NextResponse.json({ enlace: `/d/${token}` });
}
