"use client";

// Formulario pequeño para que el adulto cambie la contraseña de un estudiante
// de su familia (Bloque C, paso C6). Se usa uno por estudiante dentro de la
// lista del panel del adulto. La verificación de que el adulto puede hacerlo
// ocurre en el servidor (/api/cuenta/estudiantes/contrasena).
//
// Pensado primero para celular: una columna, campo grande y botón grande.
import { useState } from "react";

type Props = {
  estudianteId: string;
  apodo: string;
};

export default function CambiarContrasenaEstudiante({
  estudianteId,
  apodo,
}: Props) {
  const [nuevaContrasena, setNuevaContrasena] = useState("");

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
      const respuesta = await fetch("/api/cuenta/estudiantes/contrasena", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estudianteId, nuevaContrasena }),
      });
      const datos = await respuesta.json();
      if (respuesta.ok && datos.ok) {
        setExito(datos.mensaje ?? "Contraseña actualizada.");
        setNuevaContrasena("");
      } else {
        setError(datos.error ?? "No se pudo cambiar la contraseña.");
      }
    } catch {
      setError("No pudimos conectar con el servidor. Inténtalo de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  // Identificador único por estudiante para asociar etiqueta y campo.
  const idCampo = `nueva-contrasena-${estudianteId}`;

  return (
    <form onSubmit={manejarEnvio} className="mt-3 flex flex-col gap-2">
      <label htmlFor={idCampo} className="text-sm text-texto-secundario">
        Nueva contraseña para {apodo}
      </label>
      <input
        id={idCampo}
        type="password"
        autoComplete="new-password"
        required
        value={nuevaContrasena}
        onChange={(e) => setNuevaContrasena(e.target.value)}
        className="rounded-xl border border-texto-secundario/30 bg-white px-3 py-3 text-texto focus:border-azul-principal focus:outline-none"
      />

      {exito && (
        <p
          role="status"
          className="rounded-xl bg-verde-acierto/10 px-3 py-2 text-sm text-verde-acierto"
        >
          {exito}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-rojo-amable/10 px-3 py-2 text-sm text-rojo-amable"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="rounded-xl bg-azul-principal px-4 py-3 font-titulo text-white disabled:opacity-60"
      >
        {enviando ? "Cambiando…" : "Cambiar contraseña"}
      </button>
    </form>
  );
}
