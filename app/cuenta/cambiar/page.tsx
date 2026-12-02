"use client";

// Formulario para volver a la sesión del adulto (Bloque C, paso C7).
//
// En el mismo equipo, para salir de la sesión del estudiante y volver a la del
// adulto se pide el correo y la contraseña del adulto. La contraseña NO se
// guarda en el navegador: se pide cada vez. La revalidación ocurre en el
// servidor (/api/sesion/adulto), que reemplaza la cookie de sesión.
//
// Pensado primero para celular: una sola columna, contenedor centrado y estrecho.
import { useState } from "react";

export default function PaginaCambiarSesion() {
  // Estado de cada campo.
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");

  // Estado de la petición.
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function manejarEnvio(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setEnviando(true);
    setError(null);

    try {
      const respuesta = await fetch("/api/sesion/adulto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo, contrasena }),
      });
      const datos = await respuesta.json();
      if (respuesta.ok && datos.ok) {
        // Vuelve al panel del adulto.
        // Navegación completa a propósito: recarga la página para que el
        // servidor lea la cookie de la sesión del adulto recién abierta.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/cuenta/estudiantes");
      } else {
        setError(datos.error ?? "No se pudo cambiar de sesión.");
      }
    } catch {
      setError("No pudimos conectar con el servidor. Inténtalo de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-md px-4 py-8">
      <div className="rounded-xl bg-tarjeta p-6 shadow-sm">
        <h1 className="font-titulo text-2xl text-texto">
          Volver a la cuenta del adulto
        </h1>
        <p className="mt-2 text-texto-secundario">
          Para salir de la sesión del estudiante, escribe la contraseña del
          adulto.
        </p>

        <form onSubmit={manejarEnvio} className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="correo" className="font-titulo text-texto">
              Correo del adulto
            </label>
            <input
              id="correo"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              className="rounded-xl border border-texto-secundario/30 bg-white px-3 py-3 text-texto focus:border-azul-principal focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="contrasena" className="font-titulo text-texto">
              Contraseña del adulto
            </label>
            <input
              id="contrasena"
              type="password"
              autoComplete="current-password"
              required
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              className="rounded-xl border border-texto-secundario/30 bg-white px-3 py-3 text-texto focus:border-azul-principal focus:outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-rojo-amable/10 px-3 py-3 text-rojo-amable"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="rounded-xl bg-azul-principal px-4 py-3 font-titulo text-white disabled:opacity-60"
          >
            {enviando ? "Entrando…" : "Volver a la cuenta del adulto"}
          </button>
        </form>
      </div>
    </main>
  );
}
