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

## 10. Bloque C — Cuenta familiar (plan)

Esta sección amplía y reemplaza el esbozo breve de los pasos C1–C3 de la sección 7. Parte de lo ya hecho y verde: los bloques A, B y D están implementados; existen las tablas `familias`, `perfiles` y `materias` con RLS; las funciones `privado.familia_actual()` y `privado.es_adulto()`; los permisos por columna; e `INSERT`/`DELETE`/`TRUNCATE` revocados a `anon` y `authenticated` (esas operaciones se hacen desde el servidor con la clave secreta, que se salta la RLS). Clientes ya existentes: `lib/supabase-navegador.ts`, `lib/supabase-servidor.ts`, `lib/supabase-administrador.ts` y `proxy.ts`.

**Nota sobre la interfaz:** en la Fase 0 los formularios son sencillos y funcionales, con textos en español. El pulido visual y los textos definitivos los hará el `disenador` en la Fase 1.

### 10.1 Idea general de cada parte

- **Registro del adulto:** correo real verificado por Supabase. La casilla de política de datos se valida **en el servidor**. La familia y el perfil del adulto se crean de forma atómica (todo o nada).
- **Estudiante:** lo crea el adulto desde su panel. El servidor usa la clave secreta para crear la cuenta de Auth con correo sintético ya confirmado y el perfil con `rol = 'estudiante'`.
- **Inicio de sesión del estudiante:** con **código de familia + apodo** (nunca escribe el correo sintético) y su contraseña.
- **El adulto** puede cambiar la contraseña de un estudiante de su familia.
- **Cambio de sesión** estudiante → adulto: pide la contraseña del adulto.

### 10.2 Atomicidad del registro del adulto (punto 1)

El registro toca tres sitios: `auth.users` (lo gestiona la API de Auth), `familias` y `perfiles` (tablas SQL). Un `INSERT` en dos tablas SQL puede ir en una sola transacción; la creación del usuario de Auth **no**, porque ocurre por la API de Auth (`signUp`), fuera de cualquier transacción SQL. Por eso se combinan dos mecanismos:

1. **Una RPC «security definer» para la parte SQL.** Función `public.crear_familia_con_adulto(p_adulto_id uuid, p_nombre_familia text, p_apodo text, p_politica_aceptada_en timestamptz)` que, en **una sola transacción**, inserta la fila en `familias` (incluido el `codigo` generado) y la fila en `perfiles` del adulto (con `politica_aceptada_en`). Si algo falla, la transacción revierte y no queda ni familia ni perfil sueltos. Va en el esquema **`public`** (no `privado`): el investigador confirmó que `supabase.rpc()` solo alcanza esquemas expuestos (`public`/`graphql_public`) y una función en `privado` da error `PGRST106`. Se marca `security definer` y se protege revocando `EXECUTE` a `PUBLIC`, `anon` y `authenticated`, y concediéndolo solo a `service_role`; así únicamente el servidor con la clave secreta la ejecuta.
2. **Compensación para el límite con Auth.** El servidor llama primero a `signUp` (crea el usuario y envía el correo de verificación) y luego a la RPC. **Si la RPC falla, el servidor borra el usuario recién creado** con la clave secreta, para no dejar un adulto en `auth.users` sin familia ni perfil.

**Recomendación:** usar las dos (RPC + compensación), porque ningún mecanismo por sí solo cubre el límite entre Auth y las tablas SQL. La RPC garantiza que familia y perfil nunca queden a medias; la compensación garantiza que no quede un usuario de Auth huérfano.

Flujo del paso de registro:
1. El navegador envía correo, contraseña y la casilla de política a la ruta de servidor.
2. La ruta valida en el servidor: casilla de política marcada (si no, rechaza), apodo de 2 a 30 caracteres que **no empiece por «prueba»**, correo con formato válido.
3. La ruta llama a `signUp` (cliente de servidor), que crea el usuario y dispara el correo de verificación de Supabase.
4. La ruta llama a la RPC con el `id` devuelto, el apodo, el nombre de familia y la marca de tiempo de aceptación de la política.
5. Si la RPC falla, la ruta borra el usuario de Auth y devuelve error. Si todo va bien, pide al adulto revisar su correo.

El adulto solo puede iniciar sesión cuando confirma el correo (comportamiento normal de Supabase). *A verificar por el investigador:* que `signUp` devuelve el `id` del usuario antes de confirmar y que `admin.auth.admin.deleteUser` borra en cascada la fila de `auth.users` (el perfil cae por el `on delete cascade` ya existente).

### 10.3 Inicio de sesión del estudiante: código de familia + apodo (punto 4)

El apodo no es único entre familias (dos familias pueden tener un «Pato»). Para que el estudiante no tenga que escribir el correo sintético, se identifica con **código de familia + apodo**.

**Opción recomendada.** Cada familia tiene un **código corto** visible para el adulto (lo ve en su panel y se lo da al estudiante). El estudiante escribe código + apodo + contraseña. El servidor traduce ese par al correo sintético y hace `signInWithPassword`.

- **Cómo se genera y guarda el código:** lo genera el servidor con la clave secreta al crear la familia (dentro de la RPC de registro o en la ruta de registro). Formato propuesto: 6 caracteres en mayúscula de un alfabeto sin símbolos ambiguos (sin `0`, `O`, `1`, `I`, `L`), por ejemplo `K7PM4Q`. Se guarda en `familias.codigo`. Si choca con uno existente (muy improbable), se reintenta.
- **Restricciones de unicidad necesarias:** `familias.codigo` **único**; `perfiles(familia_id, apodo)` **único**. Así el par (código, apodo) apunta a un único estudiante.
- **Cómo traduce el servidor (código + apodo → correo):**
  1. Busca la familia por `codigo` (clave secreta).
  2. Busca el perfil por `familia_id` + `apodo` + `rol = 'estudiante'`.
  3. Obtiene el correo sintético del usuario de Auth a partir de `perfil.id` (que es el mismo `id` de `auth.users`).
  4. Hace `signInWithPassword(correoSintetico, contraseña)` con el cliente de servidor, que abre la sesión por cookie.
- *A verificar por el investigador:* la forma exacta de leer el correo del usuario desde el servidor con la clave secreta (p. ej. `admin.auth.admin.getUserById`) y su formato de respuesta.

Esta opción exige una **migración nueva 0002** (ver 10.7). No se escribe el SQL definitivo todavía.

### 10.4 Protección contra adivinar contraseñas (punto 5)

- **Contraseña del estudiante:** longitud mínima propuesta de **8 caracteres** (se valida en el servidor al crear o cambiar la contraseña). Supabase trae un mínimo configurable (por defecto más corto). *A verificar por el investigador:* el mínimo por defecto y cómo se sube en el panel de Auth, y las opciones de exigencia de complejidad.
- **Lo que ofrece Supabase de fábrica:** límite de longitud configurable y límite de frecuencia (rate limiting) en los endpoints de Auth, incluido `signInWithPassword`. *A verificar por el investigador:* los valores exactos de ese límite en el plan gratuito, porque pueden cambiar.
- **Lo que añadimos nosotros:** como el ataque de fuerza bruta a un estudiante pasa obligatoriamente por **nuestra** ruta que traduce código + apodo → correo, esa ruta lleva su propio límite de intentos: tras N intentos fallidos (propuesta: 5) para un mismo (código, apodo) o una misma IP en una ventana corta (propuesta: 15 minutos), responde con espera y no vuelve a intentar el `signInWithPassword`. Implementación sencilla: una tabla `intentos_ingreso` (o un contador en memoria para el piloto) con conteo y marca de tiempo. Para el piloto en casa un contador en memoria basta; una tabla es mejor para la Fase 2.

### 10.5 El adulto cambia la contraseña de un estudiante (punto 6)

Ruta de servidor que:
1. Lee la sesión (cliente de servidor) y comprueba que el llamante es adulto (`privado.es_adulto()`), y que el estudiante pertenece a su familia (`familia_id` del estudiante = `privado.familia_actual()` del adulto).
2. Valida la nueva contraseña (mínimo 8).
3. Cambia la contraseña con la clave secreta: `admin.auth.admin.updateUserById(estudianteId, { password })`.

Si el llamante no es adulto o el estudiante es de otra familia, devuelve error y no cambia nada. *A verificar por el investigador:* firma exacta de `updateUserById`.

### 10.6 Cambio de sesión estudiante → adulto (punto 7)

Ruta de servidor que recibe el correo y la contraseña del adulto, hace `signInWithPassword` (revalidación con Supabase) y, si es correcta, abre la sesión del adulto (reemplaza la cookie de sesión). Si la contraseña es incorrecta, se queda en la sesión del estudiante. La contraseña del adulto **no se guarda** en el navegador; se pide cada vez.

### 10.7 Migración 0002 (descripción, sin SQL final)

Archivo: `supabase/migraciones/0002_codigo_familia.sql`.

- **`familias.codigo`**: nueva columna `text`. Restricción **única**. Para las familias que ya existan se rellena con un código generado antes de volverla `not null`. Orden sugerido: (1) agregar la columna que admite nulos, (2) rellenar las filas existentes, (3) marcar `not null`, (4) agregar la restricción única.
- **`perfiles(familia_id, apodo)`**: restricción **única** compuesta, para que el par (código de familia, apodo) sea inequívoco. *A verificar por el investigador:* que ninguna familia existente tenga ya dos perfiles con el mismo apodo (si los hubiera, habría que renombrar antes de crear la restricción).
- **Permisos:** `familias.codigo` se escribe solo desde el servidor con la clave secreta (coherente con lo ya revocado a `authenticated`); el adulto puede **leer** el código de su familia por la política de lectura de `familias` que ya existe (ve la fila de su propia familia).

El SQL definitivo se escribe en la implementación, tras aprobar esta descripción.

### 10.8 Archivos del Bloque C

Rutas propuestas (nombres de carpeta propias en español; `app/` lo exige Next.js):

- `supabase/migraciones/0002_cuenta_familiar.sql` — migración descrita en 10.7, más la función `public.crear_familia_con_adulto(...)` (EXECUTE solo para `service_role`) y la tabla `intentos_ingreso`.
- `lib/validaciones.ts` — validaciones compartidas: apodo (2–30, no empieza por «prueba»), longitud de contraseña, formato de correo, casilla de política.
- `lib/codigo-familia.ts` — generación del código corto (alfabeto sin caracteres ambiguos).
- `lib/limite-intentos.ts` — conteo y bloqueo temporal de intentos de ingreso del estudiante.
- `app/cuenta/registro/page.tsx` — formulario de registro del adulto.
- `app/api/cuenta/registro/route.ts` — ruta de servidor del registro (10.2).
- `app/cuenta/estudiantes/page.tsx` — panel del adulto: lista y creación de estudiantes, muestra el código de familia.
- `app/api/cuenta/estudiantes/route.ts` — ruta de servidor que crea el estudiante (10.3) con la clave secreta, verificando que el llamante es adulto de esa familia.
- `app/api/cuenta/estudiantes/contrasena/route.ts` — ruta de servidor para que el adulto cambie la contraseña de un estudiante (10.5).
- `app/ingresar/estudiante/page.tsx` — formulario de ingreso del estudiante (código + apodo + contraseña).
- `app/api/sesion/estudiante/route.ts` — ruta de servidor que traduce código + apodo → correo y hace `signInWithPassword` (10.3 y 10.4).
- `app/cuenta/cambiar/page.tsx` — formulario para volver a la sesión del adulto.
- `app/api/sesion/adulto/route.ts` — ruta de servidor del cambio de sesión (10.6).
- `pruebas/cuenta.test.ts` — pruebas del Bloque C (10.9).

### 10.9 Pasos pequeños del Bloque C

Cada paso indica objetivo, archivos, validaciones, a qué criterio de `docs/ROADMAP.md` apunta (Fase 0), cómo se verifica y riesgos.

**Paso C1. Migración 0002 y RPC de registro.**
- Objetivo: tener la columna `codigo`, las restricciones únicas y la función atómica `crear_familia_con_adulto`.
- Archivos: `supabase/migraciones/0002_codigo_familia.sql`.
- Apunta a: base de los criterios 2 y 3.
- Verificación: la columna y las restricciones existen en el panel; una llamada de prueba a la RPC crea familia + perfil o revierte por completo.
- Riesgos: apodos duplicados previos que impidan la restricción única (se revisa antes). Mitigación: paso previo de verificación del investigador (10.7).

**Paso C2. Validaciones compartidas y utilidades.**
- Objetivo: tener en un solo sitio las reglas (apodo, contraseña, política) y la generación del código.
- Archivos: `lib/validaciones.ts`, `lib/codigo-familia.ts`, `lib/limite-intentos.ts`.
- Apunta a: criterios 2 y 3.
- Verificación: pruebas de unidad en Vitest (rechaza apodo «prueba…», apodo corto/largo, contraseña corta, política sin marcar).
- Riesgos: validar solo en el navegador. Mitigación: estas utilidades se usan en el servidor.

**Paso C3. Registro del adulto (atómico).**
- Objetivo: adulto se registra, recibe correo de verificación, familia + perfil creados de forma atómica.
- Archivos: `app/cuenta/registro/page.tsx`, `app/api/cuenta/registro/route.ts`.
- Validaciones en el servidor: política marcada, apodo válido, correo válido; compensación si la RPC falla.
- Apunta a: criterio 2.
- Verificación: tras confirmar el correo, el adulto inicia sesión; en la base quedan una familia y un perfil de adulto con `politica_aceptada_en`. Prueba de que, si la RPC falla, no queda usuario de Auth huérfano.
- Riesgos: avanzar sin aceptar la política. Mitigación: se valida en el servidor.

**Paso C4. Crear estudiante desde el panel del adulto.**
- Objetivo: el adulto crea un estudiante de su familia.
- Archivos: `app/cuenta/estudiantes/page.tsx`, `app/api/cuenta/estudiantes/route.ts`.
- Validaciones en el servidor: el llamante es adulto (`es_adulto()`) de esa familia; apodo 2–30 que no empiece por «prueba» y único en la familia; grado; año y mes de nacimiento (mes 1–12; año dentro del CHECK y «no futuro»); contraseña mínimo 8. Crea la cuenta con la clave secreta y correo sintético confirmado, y el perfil `rol = 'estudiante'`.
- Apunta a: criterio 2.
- Verificación: el adulto ve al estudiante y su código de familia; el estudiante existe en Auth confirmado.
- Riesgos: que un no-adulto o un adulto ajeno llegue a crear. Mitigación: la verificación de rol y familia en el servidor, probada en C8.

**Paso C5. Inicio de sesión del estudiante.**
- Objetivo: el estudiante entra con código + apodo + contraseña.
- Archivos: `app/ingresar/estudiante/page.tsx`, `app/api/sesion/estudiante/route.ts`.
- Validaciones: traducir código + apodo → correo; aplicar el límite de intentos; `signInWithPassword`.
- Apunta a: criterio 2.
- Verificación: el estudiante inicia sesión y ve solo su perfil; contraseña incorrecta falla; tras N fallos, la ruta bloquea temporalmente.
- Riesgos: fuga del correo sintético o del `id` en los mensajes de error. Mitigación: mensajes genéricos; nunca se devuelve el correo.

**Paso C6. El adulto cambia la contraseña de un estudiante.**
- Objetivo: restablecer la contraseña de un estudiante de la propia familia.
- Archivos: `app/api/cuenta/estudiantes/contrasena/route.ts` (y botón en el panel de C4).
- Validaciones: llamante adulto de esa familia; nueva contraseña mínimo 8; `updateUserById` con la clave secreta.
- Apunta a: criterio 2.
- Verificación: el estudiante entra con la contraseña nueva; un adulto no puede cambiar la de un estudiante ajeno.
- Riesgos: cambio sobre estudiante ajeno. Mitigación: verificación de familia, probada en C8.

**Paso C7. Cambio de sesión estudiante → adulto.**
- Objetivo: volver a la sesión del adulto pidiendo su contraseña.
- Archivos: `app/cuenta/cambiar/page.tsx`, `app/api/sesion/adulto/route.ts`.
- Validaciones: revalidar con `signInWithPassword` del adulto.
- Apunta a: criterio 3.
- Verificación: sin la contraseña correcta no se sale de la sesión del estudiante.
- Riesgos: guardar la contraseña. Mitigación: se pide cada vez, no se guarda.

**Paso C8. Pruebas del Bloque C.**
- Objetivo: cubrir los criterios 2 y 3 y los casos de abuso.
- Archivos: `pruebas/cuenta.test.ts` (Vitest, entorno node, limpieza por dominio de prueba como en `pruebas/rls.test.ts`). Los recorridos de interfaz completos (formulario + verificación de correo) van a Playwright si hace falta.
- Apunta a: criterios 2 y 3.
- Verificación: `npm test` en verde.
- Riesgos: la verificación de correo complica la prueba automática. Mitigación: usar un adulto de prueba ya confirmado con la clave secreta.

### 10.10 Casos de prueba (puntos 8, criterios 2 y 3)

Registro y atomicidad:
- Rechaza el registro si la casilla de política no está marcada (validado en el servidor).
- Rechaza apodo que empieza por «prueba».
- Rechaza apodo de menos de 2 o más de 30 caracteres.
- Registro correcto: quedan una familia (con `codigo`) y un perfil de adulto con `politica_aceptada_en`.
- Si la RPC falla, no queda usuario de Auth huérfano (la compensación lo borra).

Creación de estudiante (control de acceso):
- Un **adulto** crea un estudiante de **su** familia: éxito.
- Un **estudiante** no puede crear estudiantes: la ruta rechaza por no ser adulto.
- Un **adulto** no puede crear un estudiante en una familia **ajena**: la ruta rechaza por familia distinta.
- Rechaza apodo de estudiante duplicado dentro de la misma familia (restricción única).
- Rechaza mes fuera de 1–12 y año en el futuro.

Inicio de sesión del estudiante (criterio 2):
- Código + apodo + contraseña correctos: inicia sesión y ve solo su perfil.
- Contraseña incorrecta: falla sin revelar el correo.
- Tras N intentos fallidos: la ruta bloquea temporalmente.
- Dos familias con el mismo apodo: cada código entra a su propio estudiante.

Contraseña por el adulto:
- El adulto cambia la contraseña de un estudiante de su familia: el estudiante entra con la nueva.
- El adulto no puede cambiar la de un estudiante de otra familia: rechazado.

Cambio de sesión (criterio 3):
- Con la contraseña correcta del adulto, se abre la sesión del adulto.
- Con contraseña incorrecta, se permanece en la sesión del estudiante.

### 10.11 Decisiones o datos que necesita el usuario

1. **Longitud mínima de contraseña** (propuesta: 8) y si se exige mezcla de letras y números.
2. **Límite de intentos del estudiante** (propuesta: 5 intentos por 15 minutos por código+apodo e IP).
3. **Formato del código de familia** (propuesta: 6 caracteres en mayúscula, alfabeto sin ambiguos).
4. **Dónde guardar el conteo de intentos en el piloto**: memoria (más simple) o tabla `intentos_ingreso` (mejor para Fase 2).
5. **Mecanismo de atomicidad del registro**: confirmar RPC + compensación (recomendado).
6. Confirmar que el correo integrado de Supabase alcanza para el piloto (ver `docs/DECISIONS.md`, decisión del servidor de correo).

### 10.12 Orden de aprobación propuesto para el Bloque C

1. Decisiones de 10.11 (sobre todo 1, 2, 3 y 5).
2. Paso previo del investigador: valores exactos de Auth marcados «a verificar» y revisión de apodos duplicados existentes.
3. Paso C1 (migración 0002 y RPC).
4. Pasos C2 a C4 (validaciones, registro del adulto, crear estudiante).
5. Pasos C5 a C7 (ingreso del estudiante, cambio de contraseña, cambio de sesión).
6. Paso C8 (pruebas) y cierre.

### 10.13 Riesgos del Bloque C

- **Atomicidad imperfecta:** si la compensación (borrar el usuario de Auth) falla, puede quedar un usuario huérfano. Mitigación: registrar el fallo y una tarea de limpieza; mantener la RPC para que familia y perfil nunca queden a medias.
- **Fuga de datos en errores de ingreso:** un mensaje que revele el correo sintético o la existencia del apodo ayudaría a un atacante. Mitigación: mensajes genéricos.
- **Detalles de Supabase sin confirmar:** mínimo de contraseña, límites de frecuencia y firmas de `admin.auth.admin.*` deben verificarse antes de implementar; están marcados «a verificar por el investigador».
- **Correo de verificación en pruebas:** complica las pruebas automáticas; se usa un adulto de prueba ya confirmado.
- **Apodos duplicados previos:** bloquearían la restricción única de `perfiles(familia_id, apodo)`; se revisa antes de la migración.

**Requiere aprobación del usuario.** El Bloque C no se implementa hasta que el usuario apruebe las decisiones de 10.11 y la descripción de la migración 0002.
