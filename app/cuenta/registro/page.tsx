"use client";

// Formulario de registro del adulto (Bloque C, paso C3).
//
// Pensado primero para celular: una sola columna, contenedor centrado y
// estrecho, botón grande. La validación real ocurre en el servidor; aquí solo
// se recoge la información y se muestra el mensaje de éxito o error.
import { useState } from "react";

export default function PaginaRegistro() {
  // Estado de cada campo del formulario.
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [apodo, setApodo] = useState("");
  const [nombreFamilia, setNombreFamilia] = useState("");
  const [politicaAceptada, setPoliticaAceptada] = useState(false);

  // Estado de la petición: si está enviando, y el mensaje de éxito o de error.
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function manejarEnvio(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setEnviando(true);
    setExito(null);
    setError(null);

    try {
      const respuesta = await fetch("/api/cuenta/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo,
          contrasena,
          apodo,
          nombreFamilia,
          politicaAceptada,
        }),
      });
      const datos = await respuesta.json();
      if (respuesta.ok && datos.ok) {
        setExito(datos.mensaje ?? "Registro completado.");
      } else {
        setError(datos.error ?? "No se pudo completar el registro.");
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
          Crear cuenta familiar
        </h1>
        <p className="mt-2 text-texto-secundario">
          Tú, como adulto, creas y acompañas la cuenta. Luego podrás agregar a
          tus estudiantes.
        </p>

        <form onSubmit={manejarEnvio} className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="correo" className="font-titulo text-texto">
              Correo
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
              Contraseña
            </label>
            <input
              id="contrasena"
              type="password"
              autoComplete="new-password"
              required
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              className="rounded-xl border border-texto-secundario/30 bg-white px-3 py-3 text-texto focus:border-azul-principal focus:outline-none"
            />
            <span className="text-sm text-texto-secundario">
              Mínimo 8 caracteres.
            </span>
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
            <span className="text-sm text-texto-secundario">
              Entre 2 y 30 caracteres.
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="nombreFamilia" className="font-titulo text-texto">
              Nombre de la familia (opcional)
            </label>
            <input
              id="nombreFamilia"
              type="text"
              value={nombreFamilia}
              onChange={(e) => setNombreFamilia(e.target.value)}
              className="rounded-xl border border-texto-secundario/30 bg-white px-3 py-3 text-texto focus:border-azul-principal focus:outline-none"
            />
          </div>

          <label
            htmlFor="politica"
            className="flex items-start gap-3 text-texto-secundario"
          >
            <input
              id="politica"
              type="checkbox"
              checked={politicaAceptada}
              onChange={(e) => setPoliticaAceptada(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0"
            />
            <span>Acepto la política de tratamiento de datos.</span>
          </label>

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
            {enviando ? "Creando cuenta…" : "Crear cuenta familiar"}
          </button>
        </form>
      </div>
    </main>
  );
}
