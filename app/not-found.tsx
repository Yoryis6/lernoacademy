// Página para direcciones que no existen (404).
//
// Reemplaza la de Next.js por defecto, que está en inglés y usa estilos en
// línea que la CSP (proxy.ts) bloquea. Esta usa solo clases de Tailwind.
import Link from "next/link";

export default function PaginaNoEncontrada() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-8">
      <div className="rounded-xl bg-tarjeta p-6 shadow-sm">
        <h1 className="font-titulo text-2xl text-texto">
          No encontramos esta página
        </h1>
        <p className="mt-2 text-texto-secundario">
          Puede que la dirección esté mal escrita o que la página ya no exista.
        </p>
        <Link
          href="/"
          className="mt-4 inline-block font-bold text-azul-principal underline underline-offset-4"
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
