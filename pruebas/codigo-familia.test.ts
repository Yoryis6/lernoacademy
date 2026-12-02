// Prueba de unidad de normalizarCodigo (Bloque C).
// No toca la red ni Supabase: es una función pura.
import { describe, expect, it } from "vitest";
import { normalizarCodigo } from "@/lib/codigo-familia";

describe("normalizarCodigo", () => {
  it("pasa a mayúsculas", () => {
    expect(normalizarCodigo("k7pm4q")).toBe("K7PM4Q");
  });

  it("quita espacios al inicio, en medio y al final", () => {
    expect(normalizarCodigo("  k7 pm 4q  ")).toBe("K7PM4Q");
  });

  it("deja solo letras y dígitos (quita símbolos)", () => {
    expect(normalizarCodigo("k7-pm.4q")).toBe("K7PM4Q");
  });

  it("no hace sustituciones de caracteres ambiguos", () => {
    // La O y el 0 se conservan tal cual (solo se limpian y se ponen en mayúscula).
    expect(normalizarCodigo("o0il")).toBe("O0IL");
  });

  it("devuelve cadena vacía si no hay letras ni dígitos", () => {
    expect(normalizarCodigo("  -.-  ")).toBe("");
  });
});
