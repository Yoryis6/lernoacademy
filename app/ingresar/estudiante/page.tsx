"use client";

// Formulario de ingreso del estudiante (Bloque C, paso C5).
//
// El estudiante escribe el código de su familia, su apodo y su contraseña. La
// identificación real y el límite de intentos ocurren en el servidor; aquí solo
// se recoge la información. El mensaje de error es siempre el genérico que envía
// el servidor: nunca se dice cuál dato falló.
//
// Pensado primero para celular: una sola columna, contenedor centrado y estrecho.
import { useState } from "react";

export default function PaginaIngresoEstudiante() {
  // Estado de cada campo del formulario.
  const [codigo, setCodigo] = useState("");
  const [apodo, setApodo] = useState("");
  const [contrasena, setContrasena] = useState("");

  // Estado de la petición.
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function manejarEnvio(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setEnviando(true);
    setExito(null);
    setError(null);

    try {
      const respuesta = await fetch("/api/sesion/estudiante", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo, apodo, contrasena }),
      });
      const datos = await respuesta.json();
      if (respuesta.ok && datos.ok) {
        setExito("¡Listo!");
        // Va a la pantalla del estudiante (aún por construir).
        // Navegación completa a propósito: recarga para que el servidor lea la
        // cookie de la sesión del estudiante recién abierta.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/resolver");
      } else {
        setError(datos.error ?? "No se pudo iniciar sesión.");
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
          Ingresar (estudiante)
        </h1>
        <p className="mt-2 text-texto-secundario">
          Pide a tu acudiente el código de tu familia.
        </p>

        <form onSubmit={manejarEnvio} className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="codigo" className="font-titulo text-texto">
              Código de familia
            </label>
            <input
              id="codigo"
              type="text"
              autoCapitalize="characters"
              autoComplete="off"
              required
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              className="rounded-xl border border-texto-secundario/30 bg-white px-3 py-3 font-codigo uppercase tracking-widest text-texto focus:border-azul-principal focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="apodo" className="font-titulo text-texto">
              Tu apodo
            </label>
            <input
              id="apodo"
              type="text"
              required
              value={apodo}
              onChange={(e) => setApodo(e.target.value)}
              className="rounded-xl border border-texto-secundario/30 bg-white px-3 py-3 text-texto focus:border-azul-principal focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="contrasena" className="font-titulo text-texto">
              Contraseña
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

          {exito && (
            <p
              role="status"
              className="rounded-xl bg-verde-acierto/10 px-3 py-3 text-verde-acierto"
            >
              {exito}
            </p>
          )}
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
            {enviando ? "Entrando…" : "Ingresar"}
          </button>
        </form>
      </div>
    </main>
  );
}
