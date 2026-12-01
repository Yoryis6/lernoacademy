# Arquitectura — Lerno Academy

Documento vivo. Describe la estructura técnica y el plan de cada fase. Se actualiza cuando el usuario aprueba una decisión.

**Fase activa:** 0 · Base técnica (no iniciada). Este documento contiene el **plan propuesto** de la Fase 0. Nada aquí está implementado todavía.

---

## 1. Resumen de la Fase 0

Dejar el proyecto listo para construir: el esqueleto de Next.js, el proyecto de Supabase con tres tablas protegidas con reglas de seguridad por fila (RLS), la cuenta familiar funcionando (adulto que se registra y crea estudiantes), las pruebas automáticas y la integración continua.

No se construye todavía nada del tutor, ni fichas, ni páginas de materias: eso es Fase 1.

---

## 2. Entorno verificado (por el investigador)

- Node v24.22.3, npm 11.19.1, Git 2.56.1, Python 3.13.15. Todo cumple.
- Next.js estable: 16.4.6. `npx create-next-app@latest` instala por defecto TypeScript, ESLint, Tailwind CSS v4, App Router y Turbopack, **sin** carpeta `src/`. Tailwind v4 se configura con la directiva `@theme` dentro del CSS (no hay `tailwind.config.js`).
- En Next.js 16 `next build` **no** ejecuta el linter: ESLint se corre como paso aparte en la integración continua.
- Supabase Free: 500 MB de base de datos, 50.000 usuarios activos al mes, Postgres dedicado, Auth con verificación de correo, RLS. Se pausa tras 7 días sin actividad.
- Clientes de Supabase: `@supabase/supabase-js` 2.120.0 y `@supabase/ssr` 0.12.7.
- Pruebas: Vitest 5.1.2 (con `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/dom`, `vite-tsconfig-paths`). Vitest no soporta Componentes de Servidor asíncronos: esos casos van a Playwright 1.65.1 (`npm init playwright@latest`).
- GitHub Actions es gratuito en repositorios públicos.

---

## 3. Decisiones que el usuario debe aprobar antes o durante la Fase 0

Estas quedan registradas en `docs/DECISIONS.md` solo cuando el usuario las apruebe.

1. **Cómo se autentican los estudiantes (la más importante).** Supabase Auth exige un correo y una contraseña por cuenta, pero los menores no tienen correo y la regla de datos mínimos lo prohíbe. Propuesta: cada estudiante tiene un **correo sintético interno** que nunca se usa para enviar mensajes, con la forma `apodo-SUFIJO@estudiante.lerno.local`, y una contraseña que elige el adulto. El adulto crea al estudiante desde una ruta de servidor que usa la clave `service_role` y marca el correo como ya confirmado (así no se envía ningún correo real). Alternativas consideradas: inicio de sesión anónimo de Supabase (no permite recuperar la sesión del estudiante después) y perfiles sin cuenta propia (impide que las reglas de seguridad por fila distingan a cada estudiante con `auth.uid()`). **Pendiente de aprobación del usuario.**
2. **Repositorio público en GitHub.** Necesario para que GitHub Actions sea gratuito. Como nunca se guardan claves en el repositorio, exponer el código no es un riesgo. Alternativa: repositorio privado con minutos de Actions limitados. **Pendiente de aprobación.**
3. **Dominio del correo sintético.** Se propone `estudiante.lerno.local`, un dominio interno que no envía ni recibe correo. Depende del nombre definitivo. **Pendiente.**

Pendientes del `CLAUDE.md` que **no** hacen falta en la Fase 0: edad mínima, límite diario de consultas y proveedor de IA de la Fase 2. No bloquean esta fase.

---

## 4. Estructura de carpetas (objetivo de la Fase 0)

```text
lernoacademy/
├── app/              # páginas y rutas de servidor de Next.js (nombre exigido por Next.js)
├── public/           # recursos estáticos (nombre exigido por Next.js)
├── componentes/      # piezas visuales reutilizables
├── lib/              # conexión a Supabase, utilidades
├── contenidos/
│   ├── borradores/
│   └── publicadas/
├── supabase/
│   ├── migraciones/  # tablas y reglas de seguridad (SQL)
│   └── semillas/     # datos de prueba (materias)
├── pruebas/          # pruebas de Vitest y Playwright
├── docs/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 5. Modelo de datos propuesto

Tres tablas. Las columnas de fecha usan `timestamptz` con valor por defecto `now()`. Los identificadores usan `uuid`.

### 5.1 `familias`

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | `uuid` | Clave primaria, por defecto `gen_random_uuid()` |
| `nombre` | `text` | Nombre o apellido de la familia (opcional) |
| `creada_por` | `uuid` | El adulto que la creó. Referencia a `auth.users(id)` |
| `creada_en` | `timestamptz` | Por defecto `now()` |

### 5.2 `perfiles`

Una fila por cada cuenta de Supabase Auth, sea adulto o estudiante. Guarda solo los datos mínimos del menor.

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | `uuid` | Clave primaria. Referencia a `auth.users(id)` con borrado en cascada |
| `familia_id` | `uuid` | Referencia a `familias(id)` con borrado en cascada |
| `rol` | `text` | Validado: solo `adulto` o `estudiante` |
| `apodo` | `text` | Nombre visible; en el estudiante nunca su nombre legal |
| `grado` | `text` | Solo estudiantes (por ejemplo «6.º») |
| `anio_nacimiento` | `int` | Solo estudiantes |
| `mes_nacimiento` | `int` | Solo estudiantes (1 a 12) |
| `creado_en` | `timestamptz` | Por defecto `now()` |

No se guarda documento, dirección, teléfono ni foto. El correo vive solo en `auth.users`; el del estudiante es sintético.

### 5.3 `materias`

Catálogo común a toda la plataforma. En la Fase 0 solo se siembran matemáticas y aritmética (las dos de la Fase 1).

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | `uuid` | Clave primaria, por defecto `gen_random_uuid()` |
| `clave` | `text` | Única, sin espacios (por ejemplo `matematicas`) |
| `nombre` | `text` | Nombre visible |
| `color` | `text` | Código de color del sistema visual |
| `orden` | `int` | Orden de presentación |
| `activa` | `boolean` | Por defecto `true` |

### 5.4 Relaciones

- `familias.creada_por` → `auth.users.id`
- `perfiles.id` → `auth.users.id`
- `perfiles.familia_id` → `familias.id`
- `materias` no se relaciona con las demás en la Fase 0.

---

## 6. Esbozo de las reglas de seguridad por fila (RLS)

Todas las tablas tienen RLS activado. El SQL definitivo se escribe en el paso de implementación; aquí va la intención.

Para evitar que las políticas de `perfiles` se consulten a sí mismas en bucle, se crean dos funciones auxiliares de solo lectura (tipo «security definer»):

- `familia_actual()`: devuelve el `familia_id` del usuario que hizo la petición (`auth.uid()`).
- `es_adulto()`: devuelve verdadero si ese usuario tiene `rol = 'adulto'`.

**`perfiles`**
- Leer: el usuario ve **su propia fila** siempre; además, si es adulto, ve todas las filas de su familia. Así un estudiante no ve ni a sus hermanos ni a otras familias.
- Insertar y actualizar: se hacen desde el servidor con la clave `service_role` (crear estudiante) o limitados a la propia fila y a la familia del adulto. El cliente del navegador no inserta perfiles de otros.

**`familias`**
- Leer: solo la familia propia (`id = familia_actual()`).
- Insertar: al registrarse el adulto, desde el servidor.
- Actualizar: solo el adulto de esa familia.

**`materias`**
- Leer: cualquier usuario autenticado (catálogo común).
- Insertar, actualizar y borrar: nadie desde el navegador; solo el servidor (`service_role`). En la Fase 0 se carga con una semilla.

La prueba del criterio 4 crea dos familias con un estudiante cada una y comprueba, con la clave pública (anon), que el estudiante A no puede leer la fila del estudiante B ni la familia B, y que el adulto A no ve nada de la familia B.

---

## 7. Plan de pasos (pequeños y verificables)

Cada paso indica objetivo, archivos, comandos (marcando los que **necesitan aprobación**), a qué criterio de aceptación de `docs/ROADMAP.md` apunta, cómo se comprueba y los riesgos.

### Bloque A — Repositorio y esqueleto del proyecto

**Paso A1. Preparar el repositorio Git y subirlo a GitHub.**
- Objetivo: tener control de versiones y permitir que GitHub Actions corra gratis.
- Archivos: ninguno nuevo del código; se inicia el repositorio sobre la carpeta actual.
- Comandos (necesita aprobación: crear repositorio público): `git init`; `git add`; `git commit`; crear el repositorio en GitHub y `git remote add` + `git push`.
- Apunta a: criterio 5 y 6 (base para la integración continua y para comprobar que no hay claves).
- Comprobación: el repositorio aparece en GitHub con `CLAUDE.md`, `README.md` y `docs/`, y sin `.env.local`.
- Riesgos: subir una clave por error. Mitigación: crear primero `.gitignore` (paso A4) antes del primer `push`.

**Paso A2. Crear el proyecto Next.js.**
- Objetivo: generar el esqueleto con TypeScript, Tailwind y App Router.
- Archivos: crea `package.json`, `app/`, `public/`, configuración de ESLint y de TypeScript, y el CSS con la directiva `@theme` de Tailwind v4.
- Comandos (necesita aprobación: instala dependencias y descarga paquetes): `npx create-next-app@latest`. Como la carpeta ya tiene `README.md`, `CLAUDE.md` y `docs/`, el proyecto se genera **en una carpeta temporal** y luego se copian los archivos a la carpeta del proyecto para no perder lo existente.
- Apunta a: criterio 1.
- Comprobación: `npm run dev` abre `http://localhost:3000`.
- Riesgos: `create-next-app` se niega a escribir sobre una carpeta con archivos en conflicto (por ejemplo `README.md`). Por eso se genera aparte y se copia. Riesgo menor: que el usuario pierda el `README.md`; mitigación: copiar solo lo que falta.

**Paso A3. Acomodar la estructura de carpetas en español.**
- Objetivo: dejar las carpetas del `README.md`.
- Archivos: crear `componentes/`, `lib/`, `contenidos/borradores/`, `contenidos/publicadas/`, `supabase/migraciones/`, `supabase/semillas/`, `pruebas/` (cada una con un archivo `.gitkeep` o un `LEEME.md` corto para que Git las conserve).
- Comandos: ninguno especial (crear carpetas).
- Apunta a: entregable de estructura.
- Comprobación: la estructura coincide con la sección 4.
- Riesgos: ninguno relevante.

**Paso A4. Crear `.gitignore` y `.env.example`.**
- Objetivo: que `.env.local` nunca entre al repositorio y documentar las variables sin valores.
- Archivos: `.gitignore` (incluye `.env.local` y `node_modules`) y `.env.example` con los nombres de variables **sin valores reales**: la URL del proyecto de Supabase, la clave pública (anon) y, marcada como solo de servidor, la `service_role`.
- Comandos: ninguno.
- Apunta a: criterio 6 y entregable de variables.
- Comprobación: `git status` no muestra `.env.local`; `.env.example` no tiene secretos.
- Riesgos: confundir la clave pública con la `service_role`. Mitigación: comentarios claros en `.env.example` sobre cuál va al navegador y cuál solo al servidor.

### Bloque B — Supabase y base de datos

**Paso B1. Crear el proyecto de Supabase (plan gratuito).**
- Objetivo: tener la base de datos y Auth.
- Archivos: ninguno; se obtiene la URL y las claves, que el **usuario** escribe en `.env.local` (nunca el agente).
- Comandos (necesita aprobación: crear el proyecto en Supabase): se hace en el panel de Supabase.
- Apunta a: criterios 2, 3 y 4.
- Comprobación: el proyecto responde y las claves funcionan desde `.env.local`.
- Riesgos: el proyecto gratuito se pausa tras 7 días sin uso (hay que reactivarlo). Registrado en «Opciones de pago para después».

**Paso B2. Conectar la aplicación con Supabase.**
- Objetivo: cliente para el navegador (clave pública) y cliente para el servidor.
- Archivos: `lib/supabase-navegador.ts` (usa la clave pública) y `lib/supabase-servidor.ts` (usa las cookies de sesión y, en rutas protegidas, la `service_role`). Usa `@supabase/ssr` 0.12.7 y `@supabase/supabase-js` 2.120.0.
- Comandos (necesita aprobación: instalar dependencias): `npm install @supabase/supabase-js @supabase/ssr`.
- Apunta a: criterios 2, 3, 4.
- Comprobación: una página de prueba lee las materias sembradas.
- Riesgos: filtrar la `service_role` al navegador. Mitigación: la `service_role` solo se importa en archivos de servidor; se revisa en la auditoría (paso E1).

**Paso B3. Primera migración: tablas y RLS.**
- Objetivo: crear `familias`, `perfiles`, `materias`, las funciones auxiliares y las políticas RLS de la sección 6.
- Archivos: `supabase/migraciones/0001_tablas_base.sql`.
- Comandos: ejecutar el SQL en el panel de Supabase o con su herramienta de migraciones (se decide en implementación).
- Apunta a: criterio 4 y entregable de tablas.
- Comprobación: las tres tablas existen con RLS activado (se ve en el panel).
- Riesgos: una política mal escrita que deje ver datos de otra familia. Mitigación: la prueba del paso D3.

**Paso B4. Semilla de materias.**
- Objetivo: cargar matemáticas y aritmética.
- Archivos: `supabase/semillas/materias.sql`.
- Comandos: ejecutar el SQL de la semilla.
- Apunta a: entregable de tablas.
- Comprobación: la página de prueba muestra las dos materias.
- Riesgos: ninguno relevante.

### Bloque C — Cuenta familiar

**Paso C1. Registro del adulto.**
- Objetivo: el adulto se registra con correo, lo verifica y acepta la política de datos.
- Archivos: `app/cuenta/registro/page.tsx` y una ruta de servidor que, tras verificar el correo, crea la `familia` y el `perfil` del adulto. Casilla obligatoria de aceptación de la política (Ley 1581 de 2012).
- Comandos: ninguno nuevo.
- Apunta a: criterio 2.
- Comprobación: el adulto recibe el correo de verificación de Supabase y, al confirmarlo, puede iniciar sesión.
- Riesgos: permitir avanzar sin aceptar la política. Mitigación: validar la casilla en el servidor, no solo en el navegador.

**Paso C2. Crear cuenta de estudiante.**
- Objetivo: el adulto crea un estudiante con apodo, grado, año y mes de nacimiento.
- Archivos: `app/cuenta/estudiantes/page.tsx` y una ruta de servidor que usa la `service_role` para crear la cuenta en Auth con **correo sintético** (decisión del punto 3.1), marca el correo como confirmado y crea el `perfil` con `rol = 'estudiante'` en la misma familia.
- Comandos: ninguno nuevo.
- Apunta a: criterio 2.
- Comprobación: el estudiante inicia sesión con sus credenciales y ve solo su perfil.
- Riesgos: depende de la decisión 3.1. Si el usuario elige otra estrategia, este paso cambia. Riesgo de choque de correos sintéticos: se evita con un sufijo único.

**Paso C3. Cambio de sesión de estudiante a adulto.**
- Objetivo: para volver a la sesión del adulto en el mismo equipo se pide la contraseña del adulto.
- Archivos: `app/cuenta/cambiar/page.tsx` y una ruta de servidor que vuelve a autenticar al adulto con su correo y contraseña antes de abrir su sesión.
- Comandos: ninguno nuevo.
- Apunta a: criterio 3.
- Comprobación: sin la contraseña correcta del adulto no se sale de la sesión del estudiante.
- Riesgos: guardar la contraseña en el navegador. Mitigación: no se guarda; se pide cada vez.

### Bloque D — Pruebas e integración continua

**Paso D1. Configurar Vitest.**
- Objetivo: pruebas de unidad y de componentes sencillos.
- Archivos: `vitest.config.ts`, `pruebas/ejemplo.test.ts` y un script `test` en `package.json`.
- Comandos (necesita aprobación: instalar dependencias): `npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom vite-tsconfig-paths`.
- Apunta a: criterio 5.
- Comprobación: `npm test` pasa.
- Riesgos: intentar probar Componentes de Servidor asíncronos con Vitest (no los soporta). Mitigación: esos casos van a Playwright (paso D2).

**Paso D2. Configurar Playwright.**
- Objetivo: pruebas de extremo a extremo del registro y del inicio de sesión.
- Archivos: `playwright.config.ts` y `pruebas/registro.spec.ts`.
- Comandos (necesita aprobación: instala navegadores y dependencias): `npm init playwright@latest`.
- Apunta a: criterios 2, 3.
- Comprobación: la prueba recorre registro e inicio de sesión del estudiante.
- Riesgos: la verificación de correo complica la prueba automática. Mitigación: usar un usuario de prueba ya confirmado o la herramienta de pruebas de Supabase.

**Paso D3. Prueba de permisos (RLS).**
- Objetivo: demostrar que un estudiante no ve datos de otra familia ni de otro estudiante, y que el adulto solo ve su familia.
- Archivos: `pruebas/rls.test.ts` (o un `.spec.ts` de Playwright): crea dos familias con un estudiante cada una y, usando la clave pública, comprueba que cada quien solo ve lo suyo.
- Comandos: `npm test`.
- Apunta a: criterio 4.
- Comprobación: la prueba falla si alguna política deja ver datos ajenos.
- Riesgos: usar la `service_role` en la prueba saltaría la RLS y daría un falso aprobado. Mitigación: la prueba de permisos usa la **clave pública**, nunca la `service_role`.

**Paso D4. Integración continua con GitHub Actions.**
- Objetivo: correr el linter y las pruebas en cada envío.
- Archivos: `.github/workflows/pruebas.yml` con pasos para ESLint (recordar que en Next.js 16 el linter se corre aparte), Vitest y Playwright.
- Comandos: se ejecutan solos al hacer `push`.
- Apunta a: criterio 5.
- Comprobación: GitHub Actions muestra la marca verde tras un `push`.
- Riesgos: las pruebas que tocan Supabase necesitan claves. Mitigación: usar los «secrets» del repositorio en GitHub, nunca claves escritas en el YAML.

### Bloque E — Seguridad y cierre

**Paso E1. Auditoría de seguridad.**
- Objetivo: confirmar que no hay claves en el repositorio y que la `service_role` solo vive en el servidor.
- Archivos: ninguno (el subagente `seguridad` solo reporta).
- Comandos: revisión del historial de Git y de los archivos.
- Apunta a: criterio 6.
- Comprobación: informe sin hallazgos críticos.
- Riesgos: una clave en un commit antiguo. Mitigación: revisar antes del primer `push` público.

**Paso E2. Evidencias y cierre.**
- Objetivo: registrar la evidencia de la fase.
- Archivos: `docs/EVIDENCIAS/etapa-0.md` (lo hace `qa`) y anotar las decisiones aprobadas en `docs/DECISIONS.md`.
- Comandos: ninguno.
- Apunta a: cierre de la fase (todos los criterios).
- Comprobación: la evidencia marcada «Aprobado» por el usuario.
- Riesgos: ninguno.

---

## 8. Orden de aprobación propuesto

El usuario puede aprobar por sub-bloques, no todo de una vez:

1. **Decisiones (sección 3)**, en especial cómo se autentican los estudiantes. Sin esto no empieza el bloque C.
2. **Bloque A** (repositorio y esqueleto). Aprobar `create-next-app` y el repositorio público.
3. **Bloque B** (Supabase y base de datos). Aprobar crear el proyecto de Supabase e instalar sus clientes.
4. **Bloque C** (cuenta familiar). Depende de la decisión 3.1 ya aprobada.
5. **Bloque D** (pruebas e integración continua). Aprobar instalar Vitest y Playwright.
6. **Bloque E** (seguridad y cierre).

---

## 9. Riesgos generales de la fase

- El proyecto gratuito de Supabase se pausa tras 7 días sin actividad; hay que reactivarlo desde el panel.
- La verificación de correo puede complicar las pruebas automáticas; se usa un usuario de prueba ya confirmado.
- La clave `service_role` es muy poderosa: si se filtra, da acceso total. Solo vive en `.env.local` y en los «secrets» de GitHub.
- Tailwind v4 se configura dentro del CSS y no con `tailwind.config.js`; quien busque ese archivo no lo encontrará.

---

**Requiere aprobación del usuario.** Este plan no se implementa hasta que el usuario apruebe, como mínimo, la decisión del flujo de autenticación del estudiante (sección 3.1) y el repositorio público (sección 3.2).
