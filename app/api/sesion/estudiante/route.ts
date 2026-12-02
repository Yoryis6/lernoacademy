// Ruta de servidor del ingreso del estudiante (Bloque C, paso C5).
//
// El estudiante entra con CÓDIGO de familia + APODO + contraseña; nunca escribe
// ni ve su correo sintético. Esta ruta traduce (código + apodo) → correo
// sintético y abre la sesión con el cliente de servidor (fija la cookie).
//
// Reglas de seguridad (docs/ARCHITECTURE.md § 10.3 y § 10.4):
//   - Límite de intentos propio por (código + apodo) para frenar la fuerza bruta.
//   - Mensajes de error SIEMPRE genéricos: nunca se revela si falló el código, el
//     apodo o la contraseña, ni se devuelve el correo sintético. Así un atacante
//     no puede adivinar qué dato existe.
import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-servidor";
import { createAdminSupabaseClient } from "@/lib/supabase-administrador";
import { normalizarCodigo } from "@/lib/codigo-familia";
import {
  estaBloqueado,
  registrarIntentoFallido,
  limpiarIntentos,
} from "@/lib/limite-intentos";

type CuerpoIngreso = {
  codigo?: unknown;
  apodo?: unknown;
  contrasena?: unknown;
};

// Mensaje genérico de credenciales incorrectas (no revela qué dato falló).
const MENSAJE_GENERICO = "Código, apodo o contraseña incorrectos.";

export async function POST(request: Request) {
  // Lee el cuerpo como JSON.
  let cuerpo: CuerpoIngreso;
  try {
    cuerpo = (await request.json()) as CuerpoIngreso;
  } catch {
    return NextResponse.json(
      { ok: false, error: "No se pudo leer la información enviada." },
      { status: 400 },
    );
  }

  const codigoEntrada = typeof cuerpo.codigo === "string" ? cuerpo.codigo : "";
  const apodoEntrada = typeof cuerpo.apodo === "string" ? cuerpo.apodo : "";
  const contrasena =
    typeof cuerpo.contrasena === "string" ? cuerpo.contrasena : "";

  // a. Prepara la clave del límite de intentos: código normalizado + apodo en
  //    minúsculas. La clave se guarda siempre en hash dentro de lib/limite-intentos.
  const admin = createAdminSupabaseClient();
  const codigoNorm = normalizarCodigo(codigoEntrada);
  const apodoNorm = apodoEntrada.trim().toLowerCase();
  const clave = `${codigoNorm}|${apodoNorm}`;

  // b. ¿Bloqueado por demasiados intentos recientes?
  if (await estaBloqueado(admin, clave)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.",
      },
      { status: 429 },
    );
  }

  // c. Busca la familia por su código (clave secreta, se salta la RLS).
  const { data: familia } = await admin
    .from("familias")
    .select("id")
    .eq("codigo", codigoNorm)
    .maybeSingle();

  // d. Si hay familia, busca sus estudiantes y empareja el apodo en JS (sin
  //    comodines de ilike, para controlar exactamente la comparación).
  let perfilId: string | null = null;
  if (familia) {
    const { data: estudiantes } = await admin
      .from("perfiles")
      .select("id, apodo")
      .eq("familia_id", familia.id)
      .eq("rol", "estudiante");

    const encontrado = (estudiantes ?? []).find(
      (e) => String(e.apodo).trim().toLowerCase() === apodoNorm,
    );
    perfilId = encontrado ? encontrado.id : null;
  }

  // e. Sin familia o sin estudiante que empareje: registra el fallo y responde
  //    con el MISMO mensaje genérico.
  if (!perfilId) {
    await registrarIntentoFallido(admin, clave);
    return NextResponse.json(
      { ok: false, error: MENSAJE_GENERICO },
      { status: 401 },
    );
  }

  // f. Obtiene el correo sintético a partir del id del perfil (= id de auth.users).
  const u = await admin.auth.admin.getUserById(perfilId);
  const correo = u.data.user?.email;
  if (!correo) {
    await registrarIntentoFallido(admin, clave);
    return NextResponse.json(
      { ok: false, error: MENSAJE_GENERICO },
      { status: 401 },
    );
  }

  // g. Inicia sesión con el cliente de SERVIDOR para que fije la cookie.
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: correo,
    password: contrasena,
  });
  if (error) {
    await registrarIntentoFallido(admin, clave);
    return NextResponse.json(
      { ok: false, error: MENSAJE_GENERICO },
      { status: 401 },
    );
  }

  // Éxito: limpia los intentos de esta clave y responde.
  await limpiarIntentos(admin, clave);
  return NextResponse.json({ ok: true }, { status: 200 });
}
