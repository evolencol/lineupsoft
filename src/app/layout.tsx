import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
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
    <html lang="es" data-theme="dark" data-wall="ash" suppressHydrationWarning>
      <body className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
