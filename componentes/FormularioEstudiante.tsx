"use client";

// Formulario para que el adulto cree un estudiante de su familia (Bloque C,
// paso C4). Es un componente de cliente separado del panel (la página de
// estudiantes es un componente de servidor). Al crear con éxito, refresca la
// página para que el panel muestre al nuevo estudiante, y deja un mensaje en
// verde.
//
// Pensado primero para celular: una columna, campos grandes, botón grande.
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function FormularioEstudiante() {
  const router = useRouter();

  // Estado de cada campo.
  const [apodo, setApodo] = useState("");
  const [grado, setGrado] = useState("");
  const [anioNacimiento, setAnioNacimiento] = useState("");
  const [mesNacimiento, setMesNacimiento] = useState("");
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
      const respuesta = await fetch("/api/cuenta/estudiantes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apodo,
          grado,
          anioNacimiento,
          mesNacimiento,
          contrasena,
        }),
      });
      const datos = await respuesta.json();
      if (respuesta.ok && datos.ok) {
        setExito(`Agregamos a ${datos.apodo} a tu familia.`);
        // Limpia el formulario y recarga los datos del panel.
        setApodo("");
        setGrado("");
        setAnioNacimiento("");
        setMesNacimiento("");
        setContrasena("");
        router.refresh();
      } else {
        setError(datos.error ?? "No se pudo agregar al estudiante.");
      }
    } catch {
      setError("No pudimos conectar con el servidor. Inténtalo de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={manejarEnvio} className="mt-4 flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="apodo" className="font-titulo text-texto">
          Apodo del estudiante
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
          Entre 2 y 30 caracteres. No uses su nombre legal.
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="grado" className="font-titulo text-texto">
          Grado
        </label>
        <input
          id="grado"
          type="text"
          required
          value={grado}
          onChange={(e) => setGrado(e.target.value)}
          placeholder="Por ejemplo: 6.º"
          className="rounded-xl border border-texto-secundario/30 bg-white px-3 py-3 text-texto focus:border-azul-principal focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="anioNacimiento" className="font-titulo text-texto">
          Año de nacimiento
        </label>
        <input
          id="anioNacimiento"
          type="number"
          inputMode="numeric"
          required
          value={anioNacimiento}
          onChange={(e) => setAnioNacimiento(e.target.value)}
          placeholder="Por ejemplo: 2013"
          className="rounded-xl border border-texto-secundario/30 bg-white px-3 py-3 text-texto focus:border-azul-principal focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="mesNacimiento" className="font-titulo text-texto">
          Mes de nacimiento
        </label>
        <input
          id="mesNacimiento"
          type="number"
          inputMode="numeric"
          min={1}
          max={12}
          required
          value={mesNacimiento}
          onChange={(e) => setMesNacimiento(e.target.value)}
          placeholder="Del 1 al 12"
          className="rounded-xl border border-texto-secundario/30 bg-white px-3 py-3 text-texto focus:border-azul-principal focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="contrasena" className="font-titulo text-texto">
          Contraseña del estudiante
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
          Mínimo 8 caracteres. Tu estudiante la usará para entrar.
        </span>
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
        {enviando ? "Agregando…" : "Agregar estudiante"}
      </button>
    </form>
  );
}
