// Ruta de servidor para crear un estudiante (Bloque C, paso C4).
//
// Requiere una sesión de adulto. La familia NUNCA se recibe del cuerpo: se
// deriva del solicitante dentro de crearEstudianteParaAdulto, que además
// comprueba que el solicitante sea adulto. Así un adulto solo puede crear
// estudiantes en SU familia y un estudiante no puede crear a nadie.
//
// Nunca se devuelve el correo sintético del estudiante.
import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-servidor";
import { createAdminSupabaseClient } from "@/lib/supabase-administrador";
import { crearEstudianteParaAdulto } from "@/lib/cuenta";

type CuerpoEstudiante = {
  apodo?: unknown;
  grado?: unknown;
  anioNacimiento?: unknown;
  mesNacimiento?: unknown;
  contrasena?: unknown;
};

export async function POST(request: Request) {
  // a. Debe haber sesión. La sesión se lee de las cookies (cliente de servidor).
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Debes iniciar sesión." },
      { status: 401 },
    );
  }

  // b. Lee el cuerpo. El año y el mes llegan como texto desde el formulario;
  //    se convierten a número para que las validaciones de lib/cuenta decidan.
  let cuerpo: CuerpoEstudiante;
  try {
    cuerpo = (await request.json()) as CuerpoEstudiante;
  } catch {
    return NextResponse.json(
      { ok: false, error: "No se pudo leer la información enviada." },
      { status: 400 },
    );
  }

  const apodo = typeof cuerpo.apodo === "string" ? cuerpo.apodo : "";
  const grado = typeof cuerpo.grado === "string" ? cuerpo.grado : "";
  const contrasena =
    typeof cuerpo.contrasena === "string" ? cuerpo.contrasena : "";
  const anioNacimiento = Number(cuerpo.anioNacimiento);
  const mesNacimiento = Number(cuerpo.mesNacimiento);

  // c. Crea el estudiante. La familia sale del solicitante (user.id).
  const admin = createAdminSupabaseClient();
  const res = await crearEstudianteParaAdulto(admin, {
    solicitanteId: user.id,
    apodo,
    grado,
    anioNacimiento,
    mesNacimiento,
    contrasena,
  });

  // d. Respuesta según el resultado.
  if (res.ok) {
    return NextResponse.json({ ok: true, apodo: res.apodo }, { status: 200 });
  }
  return NextResponse.json({ ok: false, error: res.error }, { status: 400 });
}
