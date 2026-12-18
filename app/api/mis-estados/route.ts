import { NextResponse } from "next/server";
import { usuarioActual } from "@/lib/auth";
import { estadosDe } from "@/lib/estados";

export const dynamic = "force-dynamic";

export async function GET() {
  const u = await usuarioActual();
  if (!u?.email) return NextResponse.json({ comprados: [], pendientes: {} }, { headers: { "Cache-Control": "no-store" } });
  const { comprados, pendientes } = await estadosDe(u.email);
  return NextResponse.json(
    { comprados, pendientes: Object.fromEntries(pendientes.map((p) => [p.ebookId, p.pedidoId])) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
