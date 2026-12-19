import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { usuarioActual, esAdminEmail } from "@/lib/auth";

const BOT = /bot|crawl|spider|preview|facebookexternalhit|whatsapp\/|slurp|headless/i;

export async function POST(req: Request) {
  try {
    if (BOT.test(req.headers.get("user-agent") || "")) return new NextResponse(null, { status: 204 });
    const b = await req.json().catch(() => ({}));
    const ruta = String(b.ruta || "/").slice(0, 200);
    const v = String(b.v || "").slice(0, 64);
    if (!v || ruta.startsWith("/admin")) return new NextResponse(null, { status: 204 });
    // Las visitas de la administradora no cuentan.
    if (req.headers.get("cookie")?.includes("sb-")) {
      const u = await usuarioActual().catch(() => null);
      if (u?.email && esAdminEmail(u.email)) return new NextResponse(null, { status: 204 });
    }
    const m = ruta.match(/^\/ebook\/([^/?#]+)/);
    await db().from("visitas").insert({
      visitante: v, ruta, ebook_slug: m ? decodeURIComponent(m[1]) : null,
      origen: String(b.origen || "directo").slice(0, 30), dispositivo: b.celular ? "celular" : "computadora",
    });
  } catch {}
  return new NextResponse(null, { status: 204 });
}
