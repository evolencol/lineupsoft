import type { Metadata } from "next";
import { JetBrains_Mono, Urbanist } from "next/font/google";
import "./globals.css";

const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: "Line Up Entretenimiento · Work OS & Gestión Integral de Eventos",
  description:
    "Plataforma colaborativa de gestión de eventos, tareas, cronogramas, presupuestos COP, proveedores, artistas y validación documental de pagos para Line Up Entretenimiento S.A.S.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      data-theme="light"
      data-palette="slate"
      data-ground="seafoam"
      data-surface="solid"
      data-motion="full"
      suppressHydrationWarning
    >
      <body className={`${urbanist.variable} ${jetbrainsMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
