import type { Metadata } from "next";
import { Nunito, Atkinson_Hyperlegible, JetBrains_Mono } from "next/font/google";
import { connection } from "next/server";
import "./globals.css";

// Títulos: Nunito (negrita). Variable para todos los pesos.
const fuenteTitulo = Nunito({
  subsets: ["latin"],
  variable: "--fuente-titulo",
});

// Texto: Atkinson Hyperlegible (alta legibilidad). Pesos 400 y 700.
const fuenteTexto = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--fuente-texto",
});

// Código: JetBrains Mono.
const fuenteCodigo = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--fuente-codigo",
});

export const metadata: Metadata = {
  title: "Lerno Academy",
  description:
    "Plataforma gratuita de tareas guiadas paso a paso, con un adulto acompañante.",
};

// La CSP con nonce (proxy.ts) exige armar cada página en el servidor en cada
// petición: una página estática no lleva el nonce y el navegador le bloquearía
// sus scripts. connection() hace esperar a la petición real e «instant = false»
// le dice a Next.js que esta espera es a propósito (ruta que bloquea).
export const instant = false;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await connection();
  return (
    <html
      lang="es"
      className={`${fuenteTitulo.variable} ${fuenteTexto.variable} ${fuenteCodigo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
