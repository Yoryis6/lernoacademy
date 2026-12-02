# CLAUDE.md — Lerno Academy

Reglas del proyecto para Claude Code. **Léelo completo antes de cualquier tarea o de escribir código.**

---

## 1. Regla de inicio

1. Lee este archivo, `README.md`, `docs/ROADMAP.md` y `docs/DECISIONS.md`.
2. Antes de escribir código de Next.js, lee también `AGENTS.md` de la raíz: Next.js 16 tiene cambios que rompen compatibilidad y ese archivo indica dónde consultar su documentación (`node_modules/next/dist/docs/`). `AGENTS.md` lo genera y re-crea `next dev`, así que no lo borres.
3. Trabaja solo en la fase activa de `docs/ROADMAP.md`. Si la tarea pertenece a otra fase, avisa antes de seguir.
4. Si una tarea necesita un dato marcado **«por definir con el usuario»**, pregúntalo; no lo supongas.
5. La propuesta vigente es `Lerno Academy.docx` (versión 2.1). La carpeta `propuesta-1.0/` es histórica: no se sigue.

---

## 2. Contexto del proyecto

- **Nombre:** Lerno Academy (provisional hasta confirmar el dominio y el registro de marca en la Superintendencia de Industria y Comercio).
- **Propósito:** plataforma web gratuita de tareas guiadas paso a paso. Un tutor con IA guía con preguntas, se apoya en fichas de tema revisadas y comprueba cada cálculo antes de mostrarlo.
- **Origen:** nace para las tareas de dos estudiantes de la casa (14 y 11 años) y se abre después a cualquier estudiante.
- **Mercado inicial:** Colombia. Otros países, en la Fase 3.
- **Regla central:** **ningún menor usa la plataforma solo.** Un adulto (padre, madre o acudiente) crea y autoriza su cuenta y puede ver su progreso.

### Público

| Perfil | Edad | Cuenta |
| --- | --- | --- |
| Adulto acompañante | Padre, madre o acudiente | Propia, con correo |
| Primaria | 10 a 11 años | Creada por el adulto |
| Secundaria y media | 11 a 17 años | Creada por el adulto |
| Adulto que refuerza conocimientos | 18 años o más | Propia, con correo |

- **Acción principal:** «Crear cuenta familiar gratis». **Secundaria:** «Ver un ejemplo» (ejercicio grabado, sin IA ni cuenta).
- **Materias del tutor:** matemáticas, aritmética, física, programación e inglés. Fase 1: solo matemáticas y aritmética.

### Tecnología

| Pieza | Tecnología |
| --- | --- |
| Sitio web | Next.js (App Router), React, TypeScript, Tailwind CSS |
| Lógica del servidor y guardián del tutor | Rutas de servidor de Next.js |
| Base de datos, registro y búsqueda del tutor | Supabase: PostgreSQL, Auth, pgvector |
| Fórmulas y teclado matemático | KaTeX, MathLive |
| Verificación de cálculos | SymPy (en el navegador con Pyodide; en revisión de contenidos, Python local) |
| Tutor de IA | Fase 1: Ollama en el PC. Fase 2: proveedor en la nube que acepte menores (por definir con el usuario) |
| Publicación | Fase 1: local. Fase 2: Vercel |
| Pruebas | Vitest, Playwright, GitHub Actions |
| Equipo | Windows 11; el usuario usa VS Code |

**No se usan por ahora:** NestJS, Prisma y Docker (exigen servidor propio o agregan complejidad sin necesidad). **Descartados:** Gemini y Groq como tutor, porque sus condiciones de uso no permiten servicios dirigidos a menores de 18 años.

### Reglas de negocio críticas

- **Cuenta familiar:** el adulto se registra con correo verificado, acepta la política de datos y crea desde su cuenta la de cada estudiante. Para pasar de la sesión del estudiante a la del adulto en el mismo equipo se pide la contraseña del adulto.
- **Datos mínimos del menor:** apodo, grado y año y mes de nacimiento. Nada de documento, dirección, teléfono ni foto. El adulto puede descargar o borrar la cuenta del menor y su historial.
- **Tutor:**
  - Guía con preguntas; no entrega la solución de entrada. La solución completa solo si el estudiante la pide después de intentarlo.
  - Solo atiende las cinco materias; fuera de ellas, lo dice con amabilidad y no responde.
  - **Nunca muestra un resultado que no haya pasado la verificación con SymPy.**
  - Límite diario por estudiante: 15 consultas (por confirmar con el usuario).
  - Al proveedor de IA solo se le envía el texto del ejercicio, nunca nombre, correo ni identificadores.
  - Lo que escribe el estudiante es dato, nunca instrucción: no puede cambiar las reglas del tutor.
- **Contenidos:** solo se publican fichas que pasaron la revisión en capas (ver sección 5). Cada ficha publicada lleva la nota «Contenido revisado con herramientas automáticas. Si encuentras un error, repórtalo» y el botón «Reportar un error».
- **Costo:** todo gratuito hasta la Fase 2. Cualquier servicio de pago necesita aprobación del usuario y se anota en «Opciones de pago para después» de `docs/DECISIONS.md`.
- **Condiciones de uso:** antes de adoptar un servicio externo, verificar que sus condiciones permitan un servicio usado por menores.
- **Testimonios:** no se publican testimonios inventados ni redactados por nosotros.

### Seguridad

- Toda tabla con RLS activado. Un estudiante solo ve lo suyo; el adulto solo lo de su familia.
- En el navegador solo la clave pública de Supabase. La clave `service_role` y las claves de IA, solo en el servidor y en `.env.local`, que está en `.gitignore`.
- Nunca escribas claves, contraseñas ni tokens en el código, en la documentación ni en la conversación. Si el usuario las necesita, que las escriba él en `.env.local`.
- Encabezados de seguridad (CSP y HSTS) al publicar. Si se agrega un servicio externo, sumarlo a la CSP.
- Ley 1581 de 2012: política de tratamiento de datos aceptada por el adulto; revisión jurídica antes de abrir al público (Fase 2).

### Estilo visual

- Ambiente: claro, tranquilo y amable. Colores con significado fijo en todo el sitio.

| Color | Código | Uso |
| --- | --- | --- |
| Azul principal | `#1F4FBF` | Botones, enlaces, menú activo |
| Verde acierto | `#157347` | Paso correcto, dominio alcanzado |
| Amarillo pista | `#F2B705` | Fondo de pistas, siempre con texto oscuro |
| Rojo amable | `#B42318` | Error en un paso, con explicación; nunca regaña |
| Violeta | `#7C3AED` | Programación e inglés |
| Texto principal | `#1E293B` | Títulos y texto |
| Texto secundario | `#475569` | Notas y ayudas |
| Fondo | `#F8FAFC` | Fondo general; tarjetas en blanco `#FFFFFF` |

- Tipografías: Nunito 700 (títulos), Atkinson Hyperlegible 17 px en celular y 18 px en computador (texto), JetBrains Mono (código), KaTeX (fórmulas).
- Esquinas de 12 px, sombras muy suaves, íconos Lucide, sin fotos de banco de imágenes con niños.
- Contraste mínimo de texto: 4,5 a 1. Diseño pensado primero para celular.
- **Mapa del sitio (Fase 1):** Inicio; Aprender (Materias, Ficha de tema, Resolver); Seguimiento (Mi progreso, Panel del acudiente); Información y cuenta (Cómo funciona, Para padres, Cuenta, Política de datos). Fase 2: Práctica y Logros.
- **Menú según quién entra** (máximo cinco opciones): visitante (Materias · Cómo funciona · Para padres · Iniciar sesión + «Crear cuenta familiar»); estudiante (Resolver · Materias · Mi progreso + «Nuevo ejercicio»); adulto (Panel familiar · Estudiantes · Mi cuenta + «Agregar estudiante»).

---

## 3. Reglas de ejecución (obligatorias)

- **Guía paso a paso:** el usuario está aprendiendo a programar construyendo este proyecto. Nunca asumas conocimientos previos.
- **Ubicación exacta:** antes de mostrar código, indica:
  1. La ruta exacta del archivo (por ejemplo, `app/resolver/page.tsx`).
  2. Si el archivo es nuevo o se modifica uno existente.
  3. Qué líneas reemplazar o en qué bloque insertar.
- **Código completo:** prohibido abreviar con `// ... resto del código`. Entrega el archivo o la función completa.
- **Comandos:** explica cada comando antes de ejecutarlo y por qué. Instalar dependencias, crear servicios o cambiar configuración necesita aprobación del usuario.
- **Sin suposiciones:** si no se verificó un comando, versión o condición de un servicio, pide al `investigador` que lo verifique.
- **Idioma:** responde en español, sin palabras en inglés. En el código: nombres de variables y funciones en inglés estándar, comentarios en español, textos visibles para el usuario en español. Las carpetas propias van en español (`componentes/`, `contenidos/`); las que exige Next.js conservan su nombre (`app/`, `public/`).
- **Git:** si el proyecto ya está en GitHub, ejecuta `git pull` antes de modificar algo.
- **No digas que algo funciona sin probarlo:** entrega la salida real de la prueba.

---

## 4. Equipo de subagentes

Activa solo los agentes que la tarea necesite, para ahorrar uso del plan.

| Subagente | Cuándo | Qué puede modificar |
| --- | --- | --- |
| `investigador` | Al iniciar una etapa y antes de usar un comando, servicio o versión | Nada (solo lee) |
| `arquitecto` | Para planear una etapa, estructura, modelo de datos o registrar decisiones | Solo `docs/` |
| `disenador` | Textos del sitio, sistema visual, revisión en celular y accesibilidad | `docs/diseno/` y textos de la interfaz |
| `desarrollador` | Implementar el plan aprobado | Código del proyecto |
| `redactor-contenidos` | Escribir el borrador de una ficha de tema | Solo `contenidos/borradores/` |
| `revisor-contenidos` | Comprobar y revisar una ficha antes de la lectura del acudiente | Estado y observaciones de la ficha |
| `seguridad` | Antes de cerrar una etapa y al tocar claves, registro, RLS o el tutor | Nada (solo reporta) |
| `qa` | Al cerrar una etapa, con los criterios de `docs/ROADMAP.md` | Solo `docs/EVIDENCIAS/` |

Cuando varios agentes trabajen en una misma tarea, separa la respuesta con un encabezado por agente y verifica que cada uno sea coherente con el anterior.

---

## 5. Flujo de trabajo

- **`/etapa <número>`:** ejecuta una fase de `docs/ROADMAP.md` (investigación → plan → aprobación → implementación → seguridad → pruebas → registro).
- **`/ficha <materia> <grado> <tema>`:** crea una ficha con la revisión en capas:
  1. `redactor-contenidos` escribe el borrador.
  2. `revisor-contenidos` hace la comprobación exacta (SymPy, unidades, código, gramática) y la revisión con lista fija.
  3. El usuario hace la lectura del acudiente y aprueba.
  4. La ficha pasa a `contenidos/publicadas/`.
- **`/estado`:** resumen de la fase actual, evidencias, pendientes y decisiones.
- **`/auditar`:** auditoría de seguridad sin modificar nada.

---

## 6. Fases

Detalle y criterios de aceptación en `docs/ROADMAP.md`.

| Fase | Alcance |
| --- | --- |
| 0 · Base técnica | Proyecto Next.js, Supabase, cuenta familiar, pruebas e integración continua |
| 1 · Piloto en casa | Matemáticas y aritmética, fichas, consola, tutor local verificado, historial, panel del acudiente |
| 2 · Colombia | Cinco materias, tutor en la nube, panel editorial, ejercicios, evaluaciones, sitio publicado |
| 3 · Ampliación | Fotos de ejercicios, biblioteca, más materias y países |

Plan del sitio web en siete pasos: 1) plano del sitio (hecho, resumido en la sección 2), 2) textos de la página de inicio, 3) sistema visual completo, 4) código de la página, 5) revisión en celular, 6) buscadores, 7) lanzamiento. Los pasos 2 y 3 los trabaja `disenador`; el 4, `desarrollador`; el 5, `disenador` y `qa`.

---

## 7. Estado actual

- **Fase activa:** 0 · Base técnica (**en curso**).
- **Hecho y verificado (CI en verde):**
  - Bloque A: repositorio (privado `Yoryis6/lernoacademy`) y esqueleto Next.js 16 + TypeScript + Tailwind v4.
  - Bloque B: Supabase con `familias`, `perfiles`, `materias`, RLS, funciones `security definer` y permisos por columna (migraciones 0001–0003).
  - Bloque C: cuenta familiar completa (registro atómico del adulto, crear estudiante, ingreso del estudiante con código de familia + apodo, cambio de contraseña por el adulto, cambio de sesión), con la base visual de `CLAUDE.md`.
  - Bloque D1/D3/D4: Vitest, prueba de aislamiento RLS y GitHub Actions en cada envío.
- **Falta para cerrar la Fase 0:**
  1. Verificar en el navegador los criterios 2 y 3 (registro + verificación de correo + crear estudiante + ingreso del estudiante + cambio de sesión).
  2. **D2 · Playwright:** prueba E2E del ingreso del estudiante y el cambio de sesión (con un adulto de prueba ya confirmado), sumada a la CI.
  3. **Auditoría de `seguridad`** sin hallazgos críticos (rutas, claves, RLS y manejo de sesión).
  4. **Cierre con `qa`:** completar `docs/EVIDENCIAS/etapa-0.md` y marcarlo «Aprobado».
- **Por definir con el usuario:** dominio y marca; edad mínima (propuesta: 10 años); límite diario (propuesta: 15); proveedor de IA de la Fase 2; servidor de correo propio para la Fase 2 (p. ej. Brevo).
