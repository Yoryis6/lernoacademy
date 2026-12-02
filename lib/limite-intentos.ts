// Límite de intentos de ingreso del estudiante (Bloque C, punto 5).
//
// Tras varios intentos fallidos para una misma clave (código de familia + apodo,
// o la IP) se bloquea temporalmente. Para no guardar datos de más:
//   - La clave se guarda SIEMPRE como un hash SHA-256 (nunca la IP ni el apodo
//     en claro).
//   - En cada intento registrado se borran primero los registros de más de 24 h,
//     así la tabla no crece ni retiene datos antiguos.
//
// Recibe el cliente admin (clave secreta) por parámetro. Debe usarse SOLO desde
// el servidor. Se apoya en la tabla public.intentos_ingreso (migración 0002),
// a la que solo llega el servidor (RLS activada sin políticas).
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

// Parámetros del límite.
export const MAX_INTENTOS = 5;
export const VENTANA_MINUTOS = 15;
const RETENCION_HORAS = 24;

// Hash SHA-256 (hex) del identificador del intento. Así en la base nunca queda
// la IP ni el código+apodo en claro.
function hashClave(valor: string): string {
  return createHash("sha256").update(valor).digest("hex");
}

function haceMinutos(minutos: number): string {
  return new Date(Date.now() - minutos * 60 * 1000).toISOString();
}

// ¿Está bloqueada esta clave? Cuenta los intentos recientes (dentro de la
// ventana) para el hash de la clave.
export async function estaBloqueado(
  admin: SupabaseClient,
  claveSinHash: string,
): Promise<boolean> {
  const clave = hashClave(claveSinHash);
  const { count } = await admin
    .from("intentos_ingreso")
    .select("id", { count: "exact", head: true })
    .eq("clave", clave)
    .gte("creado_en", haceMinutos(VENTANA_MINUTOS));
  return (count ?? 0) >= MAX_INTENTOS;
}

// Registra un intento fallido. Antes borra los registros de más de 24 h.
export async function registrarIntentoFallido(
  admin: SupabaseClient,
  claveSinHash: string,
): Promise<void> {
  // Limpieza: borra lo que tenga más de 24 h (de cualquier clave).
  await admin
    .from("intentos_ingreso")
    .delete()
    .lt("creado_en", haceMinutos(RETENCION_HORAS * 60));
  // Registra el intento con la clave ya en hash.
  await admin.from("intentos_ingreso").insert({ clave: hashClave(claveSinHash) });
}

// Borra los intentos de una clave (p. ej. tras un ingreso exitoso).
export async function limpiarIntentos(
  admin: SupabaseClient,
  claveSinHash: string,
): Promise<void> {
  await admin
    .from("intentos_ingreso")
    .delete()
    .eq("clave", hashClave(claveSinHash));
}
