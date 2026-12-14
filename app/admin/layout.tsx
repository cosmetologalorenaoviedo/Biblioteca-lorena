import Link from "next/link";
import { exigirAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Panel", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await exigirAdmin();
  return (
    <div className="contenedor admin">
      <nav>
        <p className="eyebrow" style={{ padding: "0 14px" }}>Panel</p>
        <Link href="/admin">Resumen y estadísticas</Link>
        <Link href="/admin/ebooks">Ebooks</Link>
        <Link href="/admin/categorias">Categorías</Link>
        <Link href="/admin/pedidos">Ventas y pagos</Link>
        <Link href="/admin/compradores">Compradores</Link>
        <Link href="/admin/ajustes">Textos y datos</Link>
      </nav>
      <div style={{ minWidth: 0 }}>{children}</div>
    </div>
  );
}
