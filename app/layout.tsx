import type { Metadata } from "next";
import { Nunito, Atkinson_Hyperlegible, JetBrains_Mono } from "next/font/google";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${fuenteTitulo.variable} ${fuenteTexto.variable} ${fuenteCodigo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
