// Ruta de servidor para que el adulto cambie la contraseña de un estudiante
// de su propia familia (Bloque C, paso C6; docs/ARCHITECTURE.md § 10.5).
//
// Comprueba en el servidor que:
//   - Hay sesión (cliente de servidor).
//   - El llamante es adulto.
//   - El estudiante existe, tiene rol 'estudiante' y pertenece a la MISMA
//     familia que el adulto.
// Solo entonces cambia la contraseña con la clave secreta (updateUserById).
import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-servidor";
import { createAdminSupabaseClient } from "@/lib/supabase-administrador";
import { validarContrasena } from "@/lib/validaciones";

type CuerpoContrasena = {
  estudianteId?: unknown;
  nuevaContrasena?: unknown;
};

export async function POST(request: Request) {
  // a. Debe haber sesión.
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

  // Lee el cuerpo.
  let cuerpo: CuerpoContrasena;
  try {
    cuerpo = (await request.json()) as CuerpoContrasena;
  } catch {
    return NextResponse.json(
      { ok: false, error: "No se pudo leer la información enviada." },
      { status: 400 },
    );
  }

  const estudianteId =
    typeof cuerpo.estudianteId === "string" ? cuerpo.estudianteId : "";
  const nuevaContrasena =
    typeof cuerpo.nuevaContrasena === "string" ? cuerpo.nuevaContrasena : "";

  // b. Lee el perfil del llamante y el del estudiante con la clave secreta.
  const admin = createAdminSupabaseClient();
  const { data: llamante } = await admin
    .from("perfiles")
    .select("rol, familia_id")
    .eq("id", user.id)
    .maybeSingle();
  const { data: estudiante } = await admin
    .from("perfiles")
    .select("rol, familia_id")
    .eq("id", estudianteId)
    .maybeSingle();

  // c. Control de acceso: el llamante debe ser adulto, el estudiante debe existir
  //    con rol 'estudiante' y ser de la misma familia que el adulto.
  if (
    !llamante ||
    llamante.rol !== "adulto" ||
    !estudiante ||
    estudiante.rol !== "estudiante" ||
    estudiante.familia_id !== llamante.familia_id
  ) {
    return NextResponse.json(
      { ok: false, error: "No puedes cambiar esa contraseña." },
      { status: 403 },
    );
  }

  // d. Valida la nueva contraseña.
  const contrasenaValida = validarContrasena(nuevaContrasena);
  if (!contrasenaValida.ok) {
    return NextResponse.json(
      { ok: false, error: contrasenaValida.error },
      { status: 400 },
    );
  }

  // e. Cambia la contraseña con la clave secreta.
  const r = await admin.auth.admin.updateUserById(estudianteId, {
    password: nuevaContrasena,
  });
  if (r.error) {
    return NextResponse.json(
      { ok: false, error: "No se pudo cambiar la contraseña." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { ok: true, mensaje: "Contraseña actualizada." },
    { status: 200 },
  );
}
