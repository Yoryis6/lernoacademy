// Ruta de servidor del registro del adulto (Bloque C, paso C3).
//
// Flujo (ver docs/ARCHITECTURE.md § 10.2):
//   1. Valida en el SERVIDOR la política de datos, el correo, el apodo y la
//      contraseña (la validación del navegador es solo una ayuda, no la verdad).
//   2. Crea el usuario de Auth con signUp (dispara el correo de verificación de
//      Supabase).
//   3. Crea la familia y el perfil del adulto de forma atómica con la RPC.
//   4. Si la RPC falla, borra el usuario de Auth recién creado (compensación)
//      para no dejar un adulto huérfano sin familia ni perfil.
//
// Nunca se devuelve el código de familia aquí: el adulto lo verá en su panel
// cuando inicie sesión tras verificar su correo.
import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-servidor";
import { createAdminSupabaseClient } from "@/lib/supabase-administrador";
import { crearFamiliaConAdulto } from "@/lib/cuenta";
import {
  validarApodo,
  validarContrasena,
  validarCorreo,
} from "@/lib/validaciones";

type CuerpoRegistro = {
  correo?: unknown;
  contrasena?: unknown;
  apodo?: unknown;
  nombreFamilia?: unknown;
  politicaAceptada?: unknown;
};

export async function POST(request: Request) {
  // Lee el cuerpo como JSON. Si no es JSON válido, responde con un mensaje claro.
  let cuerpo: CuerpoRegistro;
  try {
    cuerpo = (await request.json()) as CuerpoRegistro;
  } catch {
    return NextResponse.json(
      { ok: false, error: "No se pudo leer la información enviada." },
      { status: 400 },
    );
  }

  const correo = typeof cuerpo.correo === "string" ? cuerpo.correo : "";
  const contrasena =
    typeof cuerpo.contrasena === "string" ? cuerpo.contrasena : "";
  const apodo = typeof cuerpo.apodo === "string" ? cuerpo.apodo : "";
  const nombreFamilia =
    typeof cuerpo.nombreFamilia === "string" ? cuerpo.nombreFamilia : "";
  const politicaAceptada = cuerpo.politicaAceptada === true;

  // a. Validaciones en el servidor.
  if (!politicaAceptada) {
    return NextResponse.json(
      { ok: false, error: "Debes aceptar la política de datos." },
      { status: 400 },
    );
  }
  const correoValido = validarCorreo(correo);
  if (!correoValido.ok) {
    return NextResponse.json(
      { ok: false, error: correoValido.error },
      { status: 400 },
    );
  }
  const apodoValido = validarApodo(apodo);
  if (!apodoValido.ok) {
    return NextResponse.json(
      { ok: false, error: apodoValido.error },
      { status: 400 },
    );
  }
  const contrasenaValida = validarContrasena(contrasena);
  if (!contrasenaValida.ok) {
    return NextResponse.json(
      { ok: false, error: contrasenaValida.error },
      { status: 400 },
    );
  }

  // b. Crea el usuario de Auth con signUp (envía el correo de verificación).
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signUp({
    email: correo,
    password: contrasena,
  });
  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 400 },
    );
  }

  // c. Sin usuario no se puede continuar.
  if (!data.user) {
    return NextResponse.json(
      { ok: false, error: "No se pudo crear la cuenta." },
      { status: 400 },
    );
  }

  // d. Crea familia y perfil del adulto de forma atómica (RPC con clave secreta).
  const admin = createAdminSupabaseClient();
  const res = await crearFamiliaConAdulto(admin, {
    adultoId: data.user.id,
    nombreFamilia: nombreFamilia || "Mi familia",
    apodo,
    politicaAceptadaEn: new Date().toISOString(),
  });

  // e. Compensación: si la parte SQL falla, borra el usuario de Auth huérfano.
  if (!res.ok) {
    console.error("Fallo al crear familia/perfil del adulto:", res.error);
    await admin.auth.admin.deleteUser(data.user.id);
    return NextResponse.json(
      { ok: false, error: "No se pudo completar el registro." },
      { status: 500 },
    );
  }

  // f. Éxito. No se devuelve el código de familia.
  return NextResponse.json(
    {
      ok: true,
      mensaje:
        "Te enviamos un correo para verificar tu cuenta. Ábrelo para activarla.",
    },
    { status: 200 },
  );
}
