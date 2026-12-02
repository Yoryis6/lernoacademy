// Panel del adulto: estudiantes y código de familia (Bloque C, paso C4).
//
// Es un componente de SERVIDOR: lee la sesión y los datos con el cliente de
// servidor (la RLS limita lo que puede ver a su propia familia). Debajo incluye
// el formulario de creación, que es un componente de cliente separado.
//
// Con Cache Components activado (next.config.ts), el acceso a cookies es dato
// dinámico y debe vivir dentro de un límite <Suspense>. Por eso la página es un
// contenedor estático y el contenido que lee la sesión va en un componente
// asíncrono aparte, envuelto en Suspense.
//
// Pensado primero para celular: una sola columna, contenedor centrado.
import { Suspense } from "react";
import { createServerSupabaseClient } from "@/lib/supabase-servidor";
import FormularioEstudiante from "@/componentes/FormularioEstudiante";
import CambiarContrasenaEstudiante from "@/componentes/CambiarContrasenaEstudiante";

export default function PaginaEstudiantes() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-8">
      <Suspense
        fallback={
          <p className="text-texto-secundario">Cargando tu familia…</p>
        }
      >
        <ContenidoEstudiantes />
      </Suspense>
    </main>
  );
}

// Contenido dinámico: lee la sesión y los datos de la familia.
async function ContenidoEstudiantes() {
  const supabase = await createServerSupabaseClient();

  // a. Sesión del adulto. Si no hay, se avisa con amabilidad y no se rompe.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="rounded-xl bg-tarjeta p-6 shadow-sm">
        <h1 className="font-titulo text-2xl text-texto">Estudiantes</h1>
        <p className="mt-2 text-texto-secundario">
          Inicia sesión como adulto para ver y agregar a tus estudiantes.
        </p>
      </div>
    );
  }

  // b. Código de la familia del adulto. La RLS permite al adulto ver su familia.
  const { data: familia } = await supabase
    .from("familias")
    .select("codigo")
    .eq("creada_por", user.id)
    .maybeSingle();

  // c. Estudiantes de la familia. La RLS ya limita la lista a su familia.
  //    Se incluye el id para poder cambiarle la contraseña a cada uno.
  const { data: estudiantes } = await supabase
    .from("perfiles")
    .select("id, apodo, grado")
    .eq("rol", "estudiante");

  const listaEstudiantes = estudiantes ?? [];

  return (
    <>
      {/* Código de familia */}
      <section className="rounded-xl bg-tarjeta p-6 shadow-sm">
        <h1 className="font-titulo text-2xl text-texto">Tu familia</h1>
        {familia?.codigo ? (
          <>
            <p className="mt-2 text-texto-secundario">
              Dale este código a tu estudiante para que inicie sesión (código +
              su apodo + contraseña).
            </p>
            <p className="mt-4 font-codigo text-3xl tracking-widest text-azul-principal">
              {familia.codigo}
            </p>
          </>
        ) : (
          <p className="mt-2 text-texto-secundario">
            Todavía no encontramos el código de tu familia.
          </p>
        )}
      </section>

      {/* Lista de estudiantes */}
      <section className="mt-6 rounded-xl bg-tarjeta p-6 shadow-sm">
        <h2 className="font-titulo text-xl text-texto">Tus estudiantes</h2>
        {listaEstudiantes.length > 0 ? (
          <ul className="mt-3 flex flex-col gap-2">
            {listaEstudiantes.map((estudiante) => (
              <li
                key={estudiante.id}
                className="flex flex-col rounded-xl bg-fondo px-3 py-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-titulo text-texto">
                    {estudiante.apodo}
                  </span>
                  <span className="text-texto-secundario">
                    {estudiante.grado}
                  </span>
                </div>
                <CambiarContrasenaEstudiante
                  estudianteId={estudiante.id}
                  apodo={estudiante.apodo}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-texto-secundario">
            Aún no has agregado estudiantes. Usa el formulario de abajo para
            crear el primero.
          </p>
        )}
      </section>

      {/* Formulario de creación (componente de cliente) */}
      <section className="mt-6 rounded-xl bg-tarjeta p-6 shadow-sm">
        <h2 className="font-titulo text-xl text-texto">Agregar estudiante</h2>
        <FormularioEstudiante />
      </section>
    </>
  );
}
