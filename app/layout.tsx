import "./globals.css";
import type { Metadata, Viewport } from "next";
import Cabecera from "@/components/Cabecera";
import Pie from "@/components/Pie";
import { CarritoProvider } from "@/components/Carrito";
import { SITIO } from "@/lib/formato";
import SesionDesdeEnlace from "@/components/SesionDesdeEnlace";
import Contador from "@/components/Contador";

export const metadata: Metadata = {
  appleWebApp: { capable: true, title: "Biblioteca LO", statusBarStyle: "default" },
  icons: { apple: "/apple-touch-icon.png", icon: "/icon-192.png" },
  metadataBase: new URL(SITIO),
  title: { default: "Lorena Oviedo – Biblioteca Digital", template: "%s · Lorena Oviedo" },
  description: "Ebooks de cosmetología y estética basados en ciencia. Por Lorena Oviedo, cosmetóloga y educadora.",
  openGraph: { title: "Lorena Oviedo – Biblioteca Digital", description: "Ebooks de cosmetología y estética basados en ciencia.", type: "website", locale: "es_PY" },
};
export const viewport: Viewport = { themeColor: "#FAF6F0", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Jost:wght@300;400;500&display=swap" rel="stylesheet" />
      </head>
      <body>
        <CarritoProvider>
          <SesionDesdeEnlace />
          <Contador />
          <Cabecera />
          <main>{children}</main>
          <Pie />
        </CarritoProvider>
      </body>
    </html>
  );
}
