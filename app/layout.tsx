import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { CerrarTeclado } from "@/components/cerrar-teclado";

// Letra principal de la app (panel del anfitrión y formularios).
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Letra de ancho fijo para los códigos de acceso y de confirmación.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WishListStudio",
  description: "Mesa de regalos para tus eventos",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CerrarTeclado />
        {children}
      </body>
    </html>
  );
}
