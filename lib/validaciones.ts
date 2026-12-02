// Validaciones compartidas del Bloque C (cuenta familiar).
//
// Son funciones PURAS: no tocan la red ni la base de datos. Reciben un valor y
// devuelven { ok: true } o { ok: false, error } con un mensaje en español.
// Se usan tanto en el servidor (fuente de verdad) como, si hace falta, en el
// navegador para avisar antes de enviar.

// Resultado común de todas las validaciones.
export type ResultadoValidacion = { ok: boolean; error?: string };

// Apodo: entre 2 y 30 caracteres (contando por carácter real, no por unidad de
// código, para que los emojis o letras acentuadas cuenten como uno) y que NO
// empiece por "prueba" (sin distinguir mayúsculas), reservado para datos de
// prueba.
export function validarApodo(apodo: string): ResultadoValidacion {
  const limpio = apodo.trim();
  const largo = Array.from(limpio).length;
  if (largo < 2) {
    return { ok: false, error: "El apodo debe tener al menos 2 caracteres." };
  }
  if (largo > 30) {
    return { ok: false, error: "El apodo no puede superar los 30 caracteres." };
  }
  if (limpio.toLowerCase().startsWith("prueba")) {
    return { ok: false, error: "El apodo no puede empezar por «prueba»." };
  }
  return { ok: true };
}

// Contraseña: mínimo 8 caracteres.
export function validarContrasena(contrasena: string): ResultadoValidacion {
  if (contrasena.length < 8) {
    return {
      ok: false,
      error: "La contraseña debe tener al menos 8 caracteres.",
    };
  }
  return { ok: true };
}

// Correo: formato sencillo (algo@algo.algo, sin espacios). No pretende validar
// todos los casos del estándar, solo descartar errores evidentes.
export function validarCorreo(correo: string): ResultadoValidacion {
  const patron = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!patron.test(correo.trim())) {
    return { ok: false, error: "El correo no tiene un formato válido." };
  }
  return { ok: true };
}

// Año de nacimiento: entero entre 1990 y el año actual. Rechaza el futuro.
export function validarAnioNacimiento(anio: number): ResultadoValidacion {
  const anioActual = new Date().getFullYear();
  if (!Number.isInteger(anio)) {
    return { ok: false, error: "El año de nacimiento debe ser un número entero." };
  }
  if (anio < 1990 || anio > anioActual) {
    return {
      ok: false,
      error: `El año de nacimiento debe estar entre 1990 y ${anioActual}.`,
    };
  }
  return { ok: true };
}

// Mes de nacimiento: entero entre 1 y 12.
export function validarMes(mes: number): ResultadoValidacion {
  if (!Number.isInteger(mes)) {
    return { ok: false, error: "El mes de nacimiento debe ser un número entero." };
  }
  if (mes < 1 || mes > 12) {
    return { ok: false, error: "El mes de nacimiento debe estar entre 1 y 12." };
  }
  return { ok: true };
}

// Grado: texto no vacío y de largo razonable (1 a 20 caracteres).
export function validarGrado(grado: string): ResultadoValidacion {
  const limpio = grado.trim();
  if (limpio.length < 1) {
    return { ok: false, error: "El grado no puede estar vacío." };
  }
  if (limpio.length > 20) {
    return { ok: false, error: "El grado no puede superar los 20 caracteres." };
  }
  return { ok: true };
}
