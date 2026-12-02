// Ruta de servidor del cambio de sesión estudiante → adulto (Bloque C, paso C7;
// docs/ARCHITECTURE.md § 10.6).
//
// Recibe el correo y la contraseña del adulto y hace signInWithPassword con el
// cliente de servidor. Si la contraseña es correcta, se abre la sesión del
// adulto (reemplaza la cookie de la sesión del estudiante). Si es incorrecta,
// se permanece en la sesión del estudiante. La contraseña NO se guarda.
import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-servidor";

type CuerpoSesion = {
  correo?: unknown;
  contrasena?: unknown;
};

export async function POST(request: Request) {
  // Lee el cuerpo.
  let cuerpo: CuerpoSesion;
  try {
    cuerpo = (await request.json()) as CuerpoSesion;
  } catch {
    return NextResponse.json(
      { ok: false, error: "No se pudo leer la información enviada." },
      { status: 400 },
    );
  }

  const correo = typeof cuerpo.correo === "string" ? cuerpo.correo : "";
  const contrasena =
    typeof cuerpo.contrasena === "string" ? cuerpo.contrasena : "";

  // Revalida con Supabase. Al tener éxito, fija la cookie de la sesión del adulto.
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: correo,
    password: contrasena,
  });
  if (error) {
    return NextResponse.json(
      { ok: false, error: "Correo o contraseña incorrectos." },
      { status: 401 },
    );
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
