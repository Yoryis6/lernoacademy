// @vitest-environment node
//
// Pruebas del núcleo de la cuenta familiar (Bloque C): validaciones y las
// funciones crearFamiliaConAdulto / crearEstudianteParaAdulto.
//
// Habla con el Supabase REAL. Crea adultos y estudiantes de prueba con el
// dominio "@pruebas.lerno.invalid" (nunca @estudiante.lerno.local) y los borra
// al final (afterAll). La limpieza borra SOLO usuarios cuyo correo TERMINE en
// ese dominio; nunca toca datos reales. Los apodos de prueba son nombres
// normales (no empiezan por "prueba", que la validación rechaza).
//
// No usa signUp (que enviaría correo, limitado a 2/hora): los adultos de prueba
// se crean con admin.auth.admin.createUser({ email_confirm: true }).
import { afterAll, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import {
  validarAnioNacimiento,
  validarApodo,
  validarContrasena,
  validarMes,
} from "../lib/validaciones";
import {
  crearEstudianteParaAdulto,
  crearFamiliaConAdulto,
} from "../lib/cuenta";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;

if (!url || !publishableKey || !secretKey) {
  throw new Error(
    "Faltan variables de Supabase (NEXT_PUBLIC_SUPABASE_URL, " +
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY).",
  );
}

const DOMINIO_PRUEBAS = "@pruebas.lerno.invalid";
const PASSWORD = "Prueba-" + Math.random().toString(36).slice(2) + "A1!";

const admin = createClient(url, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// Crea un adulto de prueba (usuario de Auth confirmado) y le arma familia +
// perfil con crearFamiliaConAdulto. Devuelve sus datos.
async function crearAdultoConFamilia(
  etiqueta: string,
  apodo: string,
): Promise<{ id: string; email: string; familiaId: string; codigo: string }> {
  const email = `${etiqueta}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}${DOMINIO_PRUEBAS}`;
  const creado = await admin.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
  });
  if (creado.error || !creado.data.user) {
    throw new Error("No se pudo crear el adulto de prueba: " + creado.error?.message);
  }
  const id = creado.data.user.id;
  const res = await crearFamiliaConAdulto(admin, {
    adultoId: id,
    nombreFamilia: "Familia de prueba",
    apodo,
    politicaAceptadaEn: new Date().toISOString(),
  });
  if (!res.ok) throw new Error("No se pudo crear la familia de prueba: " + res.error);
  return { id, email, familiaId: res.familiaId, codigo: res.codigo };
}

afterAll(async () => {
  const { data } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const dePrueba = (data?.users ?? []).filter((u) =>
    (u.email ?? "").endsWith(DOMINIO_PRUEBAS),
  );
  for (const u of dePrueba) {
    await admin.auth.admin.deleteUser(u.id).catch(() => {});
  }
});

describe("validaciones", () => {
  it("rechaza apodo que empieza por «prueba»", () => {
    expect(validarApodo("pruebaPato").ok).toBe(false);
    expect(validarApodo("PRUEBA-X").ok).toBe(false);
  });
  it("rechaza apodo demasiado corto o largo", () => {
    expect(validarApodo("A").ok).toBe(false);
    expect(validarApodo("A".repeat(31)).ok).toBe(false);
  });
  it("acepta un apodo normal", () => {
    expect(validarApodo("Pato").ok).toBe(true);
  });
  it("exige contraseña de al menos 8", () => {
    expect(validarContrasena("1234567").ok).toBe(false);
    expect(validarContrasena("12345678").ok).toBe(true);
  });
  it("año de nacimiento entre 1990 y el actual", () => {
    const sig = new Date().getFullYear() + 1;
    expect(validarAnioNacimiento(1989).ok).toBe(false);
    expect(validarAnioNacimiento(sig).ok).toBe(false);
    expect(validarAnioNacimiento(2013).ok).toBe(true);
  });
  it("mes entre 1 y 12", () => {
    expect(validarMes(0).ok).toBe(false);
    expect(validarMes(13).ok).toBe(false);
    expect(validarMes(6).ok).toBe(true);
  });
});

describe("crearFamiliaConAdulto", () => {
  it("crea familia (con código) y perfil de adulto", async () => {
    const a = await crearAdultoConFamilia("mama", "Mamá");
    expect(a.codigo).toHaveLength(6);
    const perfil = await admin
      .from("perfiles")
      .select("rol, politica_aceptada_en")
      .eq("id", a.id)
      .single();
    expect(perfil.data?.rol).toBe("adulto");
    expect(perfil.data?.politica_aceptada_en).not.toBeNull();
  });

  it("es atómica: un segundo registro del mismo adulto no deja familia extra", async () => {
    const a = await crearAdultoConFamilia("papa", "Papá");
    // Segundo intento con el mismo adultoId: el perfil ya existe (PK duplicada),
    // así que la RPC falla y revierte también la inserción en familias.
    const segundo = await crearFamiliaConAdulto(admin, {
      adultoId: a.id,
      nombreFamilia: "Otra",
      apodo: "Papá",
      politicaAceptadaEn: new Date().toISOString(),
    });
    expect(segundo.ok).toBe(false);
    const fams = await admin
      .from("familias")
      .select("id", { count: "exact", head: true })
      .eq("creada_por", a.id);
    expect(fams.count).toBe(1);
  });
});

describe("crearEstudianteParaAdulto (control de acceso, punto 8)", () => {
  it("un adulto crea un estudiante de su familia", async () => {
    const a = await crearAdultoConFamilia("tutor", "Tutor");
    const res = await crearEstudianteParaAdulto(admin, {
      solicitanteId: a.id,
      apodo: "Lola",
      grado: "6",
      anioNacimiento: 2013,
      mesNacimiento: 5,
      contrasena: "clave1234",
      dominioCorreo: DOMINIO_PRUEBAS,
    });
    expect(res.ok).toBe(true);
  });

  it("un estudiante NO puede crear estudiantes", async () => {
    const a = await crearAdultoConFamilia("tutor2", "Tutora");
    const est = await crearEstudianteParaAdulto(admin, {
      solicitanteId: a.id,
      apodo: "Nino",
      grado: "6",
      anioNacimiento: 2013,
      mesNacimiento: 5,
      contrasena: "clave1234",
      dominioCorreo: DOMINIO_PRUEBAS,
    });
    expect(est.ok).toBe(true);
    const idEstudiante = est.ok ? est.estudianteId : "";
    // Ahora el estudiante intenta crear otro estudiante.
    const intento = await crearEstudianteParaAdulto(admin, {
      solicitanteId: idEstudiante,
      apodo: "Otro",
      grado: "6",
      anioNacimiento: 2013,
      mesNacimiento: 5,
      contrasena: "clave1234",
      dominioCorreo: DOMINIO_PRUEBAS,
    });
    expect(intento.ok).toBe(false);
  });

  it("un adulto no puede crear en una familia ajena (siempre crea en la suya)", async () => {
    const a = await crearAdultoConFamilia("fama", "AdultoA");
    const b = await crearAdultoConFamilia("famb", "AdultoB");
    const res = await crearEstudianteParaAdulto(admin, {
      solicitanteId: a.id,
      apodo: "HijoDeA",
      grado: "6",
      anioNacimiento: 2013,
      mesNacimiento: 5,
      contrasena: "clave1234",
      dominioCorreo: DOMINIO_PRUEBAS,
    });
    expect(res.ok).toBe(true);
    const idEst = res.ok ? res.estudianteId : "";
    const perfil = await admin
      .from("perfiles")
      .select("familia_id")
      .eq("id", idEst)
      .single();
    expect(perfil.data?.familia_id).toBe(a.familiaId);
    expect(perfil.data?.familia_id).not.toBe(b.familiaId);
  });

  it("rechaza apodo duplicado en la misma familia y no deja huérfanos", async () => {
    const a = await crearAdultoConFamilia("dup", "AdultoDup");
    const uno = await crearEstudianteParaAdulto(admin, {
      solicitanteId: a.id,
      apodo: "Pato",
      grado: "6",
      anioNacimiento: 2013,
      mesNacimiento: 5,
      contrasena: "clave1234",
      dominioCorreo: DOMINIO_PRUEBAS,
    });
    expect(uno.ok).toBe(true);
    const dos = await crearEstudianteParaAdulto(admin, {
      solicitanteId: a.id,
      apodo: "Pato",
      grado: "7",
      anioNacimiento: 2012,
      mesNacimiento: 3,
      contrasena: "clave1234",
      dominioCorreo: DOMINIO_PRUEBAS,
    });
    expect(dos.ok).toBe(false);
    // Solo debe quedar un perfil "Pato" en esa familia.
    const perfiles = await admin
      .from("perfiles")
      .select("id", { count: "exact", head: true })
      .eq("familia_id", a.familiaId)
      .eq("apodo", "Pato");
    expect(perfiles.count).toBe(1);
  });

  it("rechaza apodo duplicado ignorando mayúsculas (Pato vs pato)", async () => {
    const a = await crearAdultoConFamilia("ci", "AdultoCI");
    const uno = await crearEstudianteParaAdulto(admin, {
      solicitanteId: a.id,
      apodo: "Pato",
      grado: "6",
      anioNacimiento: 2013,
      mesNacimiento: 5,
      contrasena: "clave1234",
      dominioCorreo: DOMINIO_PRUEBAS,
    });
    expect(uno.ok).toBe(true);
    // "pato" (minúscula) choca con "Pato" por el índice único (familia_id, lower(apodo)).
    const dos = await crearEstudianteParaAdulto(admin, {
      solicitanteId: a.id,
      apodo: "pato",
      grado: "7",
      anioNacimiento: 2012,
      mesNacimiento: 3,
      contrasena: "clave1234",
      dominioCorreo: DOMINIO_PRUEBAS,
    });
    expect(dos.ok).toBe(false);
  });
});

describe("seguridad de la RPC (ajuste 3)", () => {
  it("un usuario autenticado con la clave publicable NO puede llamar la RPC", async () => {
    const a = await crearAdultoConFamilia("rpc", "AdultoRpc");
    const cliente = createClient(url!, publishableKey!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const sesion = await cliente.auth.signInWithPassword({
      email: a.email,
      password: PASSWORD,
    });
    expect(sesion.error).toBeNull();
    const res = await cliente.rpc("crear_familia_con_adulto", {
      p_adulto_id: a.id,
      p_nombre_familia: "Intrusa",
      p_apodo: "Intruso",
      p_politica_aceptada_en: new Date().toISOString(),
    });
    expect(res.error).not.toBeNull();
  });
});
