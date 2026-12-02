// Núcleo lógico de la cuenta familiar (Bloque C).
//
// Estas funciones reciben por parámetro un cliente admin de Supabase
// (SupabaseClient con la clave secreta / service_role). Esta inyección de
// dependencia permite probarlas sin montar una ruta HTTP. NO importan
// "server-only" a propósito, para poder ejecutarlas desde las pruebas en Node;
// quien las use desde la aplicación debe hacerlo SIEMPRE desde el servidor, con
// el cliente que crea lib/supabase-administrador.ts.
//
// Regla de seguridad clave: el familia_id SIEMPRE se deriva del perfil del
// solicitante (su propia familia). Nunca se acepta un familia_id del exterior,
// así un adulto solo puede crear estudiantes en SU familia.
//
// Regla de privacidad: ninguna función devuelve el correo sintético del
// estudiante en sus resultados.
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  validarAnioNacimiento,
  validarApodo,
  validarContrasena,
  validarGrado,
  validarMes,
} from "./validaciones";

// --- Tipos de entrada y salida ---------------------------------------------

export type DatosFamiliaConAdulto = {
  adultoId: string;
  nombreFamilia: string;
  apodo: string;
  politicaAceptadaEn: string;
};

export type ResultadoFamiliaConAdulto =
  | { ok: true; familiaId: string; codigo: string }
  | { ok: false; error: string };

export type DatosEstudiante = {
  solicitanteId: string;
  apodo: string;
  grado: string;
  anioNacimiento: number;
  mesNacimiento: number;
  contrasena: string;
  // Dominio del correo sintético interno. Se puede sobrescribir en las pruebas.
  dominioCorreo?: string;
};

export type ResultadoEstudiante =
  | { ok: true; estudianteId: string; apodo: string }
  | { ok: false; error: string };

// --- Utilidades internas ----------------------------------------------------

// Convierte un apodo en un «slug» seguro para el correo: minúsculas, sin
// acentos ni espacios, solo [a-z0-9]. Si queda vacío, usa "estudiante".
function apodoASlug(apodo: string): string {
  const slug = apodo
    .normalize("NFD") // separa las letras de sus acentos
    .replace(/[̀-ͯ]/g, "") // quita los acentos
    .toLowerCase()
    .replace(/[^a-z0-9]/g, ""); // deja solo letras y dígitos
  return slug.length > 0 ? slug : "estudiante";
}

// Sufijo aleatorio corto para que dos estudiantes con el mismo apodo no choquen
// en el correo sintético.
function sufijoAleatorio(): string {
  return Math.random().toString(36).slice(2, 8);
}

// --- Registro atómico del adulto -------------------------------------------

// Crea la familia y el perfil del adulto en una sola transacción, llamando a la
// RPC public.crear_familia_con_adulto (definida en la migración 0002). La RPC
// genera el código de familia. El usuario de Auth del adulto debe existir ya
// (lo crea la ruta de registro con signUp o, en pruebas, con createUser).
export async function crearFamiliaConAdulto(
  admin: SupabaseClient,
  { adultoId, nombreFamilia, apodo, politicaAceptadaEn }: DatosFamiliaConAdulto,
): Promise<ResultadoFamiliaConAdulto> {
  const apodoValido = validarApodo(apodo);
  if (!apodoValido.ok) {
    return { ok: false, error: apodoValido.error! };
  }

  const { data, error } = await admin.rpc("crear_familia_con_adulto", {
    p_adulto_id: adultoId,
    p_nombre_familia: nombreFamilia,
    p_apodo: apodo,
    p_politica_aceptada_en: politicaAceptadaEn,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  // La RPC devuelve una tabla (una fila) con familia_id y codigo.
  const fila = Array.isArray(data) ? data[0] : data;
  if (!fila || !fila.familia_id || !fila.codigo) {
    return { ok: false, error: "La creación de la familia no devolvió datos." };
  }

  return { ok: true, familiaId: fila.familia_id, codigo: fila.codigo };
}

// --- Crear estudiante -------------------------------------------------------

// El adulto crea un estudiante de SU familia. Pasos:
//   1. Comprueba que el solicitante existe y es adulto.
//   2. Valida los datos del estudiante.
//   3. Crea la cuenta de Auth con un correo sintético ya confirmado.
//   4. Inserta el perfil con rol 'estudiante' en la familia del solicitante.
//   5. Si la inserción del perfil falla (p. ej. apodo duplicado), borra el
//      usuario de Auth recién creado (compensación) para no dejar huérfanos.
export async function crearEstudianteParaAdulto(
  admin: SupabaseClient,
  {
    solicitanteId,
    apodo,
    grado,
    anioNacimiento,
    mesNacimiento,
    contrasena,
    dominioCorreo = "@estudiante.lerno.local",
  }: DatosEstudiante,
): Promise<ResultadoEstudiante> {
  // 1. El solicitante debe existir y ser adulto. Su familia_id es la única que
  //    se usará; nunca se acepta un familia_id del exterior.
  const perfilAdulto = await admin
    .from("perfiles")
    .select("rol, familia_id")
    .eq("id", solicitanteId)
    .maybeSingle();

  if (perfilAdulto.error) {
    return { ok: false, error: perfilAdulto.error.message };
  }
  if (!perfilAdulto.data || perfilAdulto.data.rol !== "adulto") {
    return { ok: false, error: "Solo un adulto puede crear estudiantes." };
  }

  // 2. Validaciones de los datos del estudiante.
  const validaciones = [
    validarApodo(apodo),
    validarContrasena(contrasena),
    validarAnioNacimiento(anioNacimiento),
    validarMes(mesNacimiento),
    validarGrado(grado),
  ];
  const fallo = validaciones.find((v) => !v.ok);
  if (fallo) {
    return { ok: false, error: fallo.error! };
  }

  // 3. Correo sintético interno: nunca se usa para enviar mensajes.
  const email = `${apodoASlug(apodo)}-${sufijoAleatorio()}${dominioCorreo}`;
  const creado = await admin.auth.admin.createUser({
    email,
    password: contrasena,
    email_confirm: true,
  });
  if (creado.error || !creado.data.user) {
    return {
      ok: false,
      error: creado.error?.message ?? "No se pudo crear la cuenta del estudiante.",
    };
  }
  const nuevoId = creado.data.user.id;

  // 4. Inserta el perfil en la familia del solicitante.
  const perfil = await admin.from("perfiles").insert({
    id: nuevoId,
    familia_id: perfilAdulto.data.familia_id,
    rol: "estudiante",
    apodo,
    grado,
    anio_nacimiento: anioNacimiento,
    mes_nacimiento: mesNacimiento,
  });

  // 5. Compensación: si falla la inserción (p. ej. apodo duplicado en la misma
  //    familia, código 23505 de unicidad), borra el usuario de Auth huérfano.
  if (perfil.error) {
    await admin.auth.admin.deleteUser(nuevoId);
    if (perfil.error.code === "23505") {
      return {
        ok: false,
        error: "Ya existe un estudiante con ese apodo en tu familia.",
      };
    }
    return { ok: false, error: perfil.error.message };
  }

  // 6. Éxito. No se devuelve el correo sintético.
  return { ok: true, estudianteId: nuevoId, apodo };
}
