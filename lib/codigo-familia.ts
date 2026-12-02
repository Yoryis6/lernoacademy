// Utilidades del código de familia (Bloque C).
//
// El código de familia lo genera el servidor con la clave secreta al crear la
// familia. Usa un alfabeto sin caracteres ambiguos (sin 0, O, 1, I, L) para que
// sea fácil de dictar y teclear. Aquí vive la normalización de lo que escribe el
// adulto al dárselo a su estudiante.

// Normaliza lo que escribe una persona al introducir el código de familia:
// pasa a mayúsculas, quita espacios y deja solo letras y dígitos. NO hace
// sustituciones de caracteres ambiguos: solo limpia y pone en mayúsculas, para
// no cambiar sin querer un código válido.
export function normalizarCodigo(entrada: string): string {
  return entrada.toUpperCase().replace(/[^A-Z0-9]/g, "");
}
