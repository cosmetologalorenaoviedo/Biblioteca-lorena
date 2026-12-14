/**
 * "URL de redireccionamiento" que se carga en Pagopar:
 *    https://TU-DOMINIO/pagopar/resultado/($hash)
 * Al volver de Pagopar consultamos el estado real antes de mostrar nada.
 */
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/supabase";
import { consultarPedido } from "@/lib/pagopar";
import { aprobarPedido } from "@/lib/accesos";

export const dynamic = "force-dynamic";

export default async function Resultado({ params }: { params: Promise<{ hash: string }> }) {
  const { hash } = await params;
  const { data: p } = await db().from("pedidos").select("id,estado,total").eq("pagopar_hash", hash).maybeSingle();
  if (!p) notFound();
  if (p.estado === "pendiente") {
    const real = await consultarPedido(hash);
    if (real?.pagado) await aprobarPedido(p.id, "pagopar", real.forma_pago);
  }
  redirect(`/pedido/${p.id}`);
}
