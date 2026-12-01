// @vitest-environment node
//
// Prueba de aislamiento de las reglas de seguridad por fila (RLS) y de los
// permisos por columna (criterio 4 de la Fase 0).
//
// Habla con el Supabase REAL. Crea datos de prueba (dos familias, cada una con
// un adulto y un estudiante) usando la clave secreta, que se salta la RLS.
// Los usuarios de prueba usan un dominio propio de pruebas,
// "@pruebas.lerno.invalid" (el TLD .invalid nunca resuelve, RFC 2606). La
// limpieza (afterAll, se ejecuta aunque fallen las pruebas) borra SOLO usuarios
// cuyo correo TERMINE en ese dominio; nunca toca datos reales.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Limpia un valor de entorno: quita cualquier BOM (U+FEFF) u otro carácter
// fuera del rango de byte, que rompería los encabezados HTTP (ByteString).
// Según el origen (p. ej. un secret de CI), el valor puede llegar con un BOM.
// Avisa en qué posición estaba el carácter raro, sin mostrar el valor.
function limpiarEnv(nombre: string, valor: string | undefined): string {
  const v = valor ?? "";
  const raros: string[] = [];
  for (let i = 0; i < v.length; i++) {
    if (v.charCodeAt(i) > 255) {
      raros.push(`${i}:U+${v.charCodeAt(i).toString(16).toUpperCase()}`);
    }
  }
  if (raros.length > 0) {
    console.warn(`[prueba] ${nombre} traía caracteres fuera de rango en ${raros.join(", ")}; se limpian.`);
  }
  return v.replace(/﻿/g, "").trim();
}

const url = limpiarEnv("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);
const publishableKey = limpiarEnv(
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);
const secretKey = limpiarEnv("SUPABASE_SECRET_KEY", process.env.SUPABASE_SECRET_KEY);

if (!url || !publishableKey || !secretKey) {
  throw new Error(
    "Faltan variables de Supabase (NEXT_PUBLIC_SUPABASE_URL, " +
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY). " +
      "Define .env.local en local, o los secrets en GitHub Actions.",
  );
}

const PREFIJO = "prueba-";
// Dominio propio para los correos sintéticos de prueba. El TLD .invalid está
// reservado y nunca resuelve (RFC 2606). La limpieza borra por este dominio.
const DOMINIO_PRUEBAS = "@pruebas.lerno.invalid";
// Contraseña común solo para los usuarios de prueba de esta ejecución.
const PASSWORD = "Prueba-" + Math.random().toString(36).slice(2) + "A1!";

// Cliente con la clave secreta (service_role): se salta la RLS. Solo para
// preparar y limpiar datos de prueba, nunca para las comprobaciones.
const admin = createClient(url, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

type Persona = { id: string; email: string };
const creado = {
  familiaA: "",
  familiaB: "",
  adultoA: { id: "", email: "" } as Persona,
  estudianteA: { id: "", email: "" } as Persona,
  adultoB: { id: "", email: "" } as Persona,
  estudianteB: { id: "", email: "" } as Persona,
};

// Crea un usuario de Auth con correo sintético con prefijo "prueba-" y lo deja
// con el correo ya confirmado (no se envía ningún correo real).
async function crearUsuario(etiqueta: string): Promise<Persona> {
  const email = `${PREFIJO}${etiqueta}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}${DOMINIO_PRUEBAS}`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
  });
  if (error || !data.user) {
    throw new Error("No se pudo crear el usuario de prueba: " + error?.message);
  }
  return { id: data.user.id, email };
}

// Cliente con la clave publicable, autenticado como un usuario concreto. Las
// consultas que haga quedan sujetas a la RLS de ese usuario (como el navegador).
async function clienteComo(email: string): Promise<SupabaseClient> {
  const cli = createClient(url!, publishableKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await cli.auth.signInWithPassword({
    email,
    password: PASSWORD,
  });
  if (error) {
    throw new Error("No se pudo iniciar sesión de prueba: " + error.message);
  }
  return cli;
}

beforeAll(async () => {
  // --- Familia A: adulto A (crea la familia) + estudiante A ---
  creado.adultoA = await crearUsuario("adultoA");
  const famA = await admin
    .from("familias")
    .insert({ nombre: PREFIJO + "A", creada_por: creado.adultoA.id })
    .select("id")
    .single();
  if (famA.error) throw new Error("familia A: " + famA.error.message);
  creado.familiaA = famA.data.id;

  let r = await admin.from("perfiles").insert({
    id: creado.adultoA.id,
    familia_id: creado.familiaA,
    rol: "adulto",
    apodo: PREFIJO + "adultoA",
    politica_aceptada_en: new Date().toISOString(),
  });
  if (r.error) throw new Error("perfil adulto A: " + r.error.message);

  creado.estudianteA = await crearUsuario("estA");
  r = await admin.from("perfiles").insert({
    id: creado.estudianteA.id,
    familia_id: creado.familiaA,
    rol: "estudiante",
    apodo: PREFIJO + "estA",
    grado: "6",
    anio_nacimiento: 2013,
    mes_nacimiento: 5,
  });
  if (r.error) throw new Error("perfil estudiante A: " + r.error.message);

  // --- Familia B: adulto B + estudiante B ---
  creado.adultoB = await crearUsuario("adultoB");
  const famB = await admin
    .from("familias")
    .insert({ nombre: PREFIJO + "B", creada_por: creado.adultoB.id })
    .select("id")
    .single();
  if (famB.error) throw new Error("familia B: " + famB.error.message);
  creado.familiaB = famB.data.id;

  r = await admin.from("perfiles").insert({
    id: creado.adultoB.id,
    familia_id: creado.familiaB,
    rol: "adulto",
    apodo: PREFIJO + "adultoB",
    politica_aceptada_en: new Date().toISOString(),
  });
  if (r.error) throw new Error("perfil adulto B: " + r.error.message);

  creado.estudianteB = await crearUsuario("estB");
  r = await admin.from("perfiles").insert({
    id: creado.estudianteB.id,
    familia_id: creado.familiaB,
    rol: "estudiante",
    apodo: PREFIJO + "estB",
    grado: "7",
    anio_nacimiento: 2012,
    mes_nacimiento: 8,
  });
  if (r.error) throw new Error("perfil estudiante B: " + r.error.message);
});

afterAll(async () => {
  // Limpieza garantizada: borra SOLO los usuarios de Auth cuyo correo TERMINE
  // en "@pruebas.lerno.invalid". Al borrar el usuario, sus filas de perfiles y
  // familias se borran en cascada. Nunca toca usuarios de otro dominio.
  const { data } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const dePrueba = (data?.users ?? []).filter((u) =>
    (u.email ?? "").endsWith(DOMINIO_PRUEBAS),
  );
  for (const u of dePrueba) {
    await admin.auth.admin.deleteUser(u.id).catch(() => {
      // Si ya se borró en cascada, no pasa nada.
    });
  }
});

describe("RLS: aislamiento entre familias y permisos por columna", () => {
  it("el estudiante A solo ve su propia fila de perfiles", async () => {
    const cli = await clienteComo(creado.estudianteA.email);
    const { data, error } = await cli
      .from("perfiles")
      .select("id, apodo, familia_id");
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
    expect(data![0].id).toBe(creado.estudianteA.id);
  });

  it("el estudiante A no ve al estudiante B ni la familia B", async () => {
    const cli = await clienteComo(creado.estudianteA.email);

    const perfiles = await cli.from("perfiles").select("id");
    const idsPerfiles = (perfiles.data ?? []).map((p) => p.id);
    expect(idsPerfiles).not.toContain(creado.estudianteB.id);
    expect(idsPerfiles).not.toContain(creado.adultoB.id);

    const familias = await cli.from("familias").select("id");
    const idsFamilias = (familias.data ?? []).map((f) => f.id);
    expect(idsFamilias).toContain(creado.familiaA);
    expect(idsFamilias).not.toContain(creado.familiaB);
  });

  it("el adulto A ve a su estudiante pero no la familia B ni sus perfiles", async () => {
    const cli = await clienteComo(creado.adultoA.email);

    const perfiles = await cli.from("perfiles").select("id");
    const ids = (perfiles.data ?? []).map((p) => p.id);
    expect(ids).toContain(creado.adultoA.id);
    expect(ids).toContain(creado.estudianteA.id);
    expect(ids).not.toContain(creado.adultoB.id);
    expect(ids).not.toContain(creado.estudianteB.id);

    const familias = await cli.from("familias").select("id");
    const idsFamilias = (familias.data ?? []).map((f) => f.id);
    expect(idsFamilias).toContain(creado.familiaA);
    expect(idsFamilias).not.toContain(creado.familiaB);
  });

  it("un visitante sin sesión no ve ningún perfil ni familia", async () => {
    const cli = createClient(url!, publishableKey!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const perfiles = await cli.from("perfiles").select("id");
    expect(perfiles.data ?? []).toHaveLength(0);
    const familias = await cli.from("familias").select("id");
    expect(familias.data ?? []).toHaveLength(0);
  });

  it("el estudiante NO puede cambiarse el rol a adulto", async () => {
    const cli = await clienteComo(creado.estudianteA.email);
    const { error } = await cli
      .from("perfiles")
      .update({ rol: "adulto" })
      .eq("id", creado.estudianteA.id);
    expect(error).not.toBeNull();
  });

  it("el estudiante NO puede cambiar su familia_id", async () => {
    const cli = await clienteComo(creado.estudianteA.email);
    const { error } = await cli
      .from("perfiles")
      .update({ familia_id: creado.familiaB })
      .eq("id", creado.estudianteA.id);
    expect(error).not.toBeNull();
  });

  it("el estudiante SÍ puede cambiar su apodo (única columna permitida)", async () => {
    const cli = await clienteComo(creado.estudianteA.email);
    const { error } = await cli
      .from("perfiles")
      .update({ apodo: PREFIJO + "estA-editado" })
      .eq("id", creado.estudianteA.id);
    expect(error).toBeNull();
  });
});
