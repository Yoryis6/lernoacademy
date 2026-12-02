# Decisiones — Lerno Academy

Cada decisión con fecha, motivo y alternativas consideradas. Las más recientes arriba.

| Fecha | Decisión | Motivo | Alternativas |
| --- | --- | --- | --- |
| 2026-12-01 | Servidor de correo en la Fase 0: se usa el **correo integrado de Supabase** para la verificación del adulto. Antes de la Fase 2 hace falta un **servidor de correo propio** (por ejemplo Brevo, con plan gratuito) con el dominio del proyecto; queda anotado en «Opciones de pago para después» | El correo integrado de Supabase solo envía a los miembros del equipo del proyecto y tiene un límite bajo de envíos: sirve para el piloto en casa, pero no para abrir al público | Contratar desde ya un proveedor de correo (gasto innecesario en el piloto); seguir con el correo integrado al abrir al público (no escala y entrega poco fiable) |
| 2026-12-01 | Versiones base instaladas en la Fase 0: **Next.js 16.4.6**, **React 19.3.0** (y react-dom 19.3.0), **TypeScript 5.9.3**, **Tailwind CSS 4.3.3**. App Router, sin carpeta `src/`, Turbopack por defecto; Tailwind v4 se configura con `@theme` en el CSS (no hay `tailwind.config.js`) | Versiones estables actuales que fija `create-next-app@latest`; TypeScript quedó en 5.x (no 7), lo que evita incompatibilidades tempranas | Fijar manualmente otras versiones |
| 2026-12-01 | Autenticación del estudiante con correo sintético interno (`apodo-SUFIJO@estudiante.lerno.local`, dominio provisional hasta confirmar la marca) y contraseña elegida por el adulto; la cuenta la crea el servidor con `service_role` y marca el correo como confirmado (no se envía correo real) | El menor no tiene correo y la regla de datos mínimos lo prohíbe, pero Supabase Auth necesita una credencial por cuenta y la RLS necesita distinguir a cada estudiante con `auth.uid()` | Inicio anónimo de Supabase (no recupera la sesión del estudiante); perfiles sin cuenta propia (la RLS no distingue al estudiante) |
| 2026-12-01 | Repositorio de GitHub privado (`Yoryis6/lernoacademy`, rama `main`) | Decisión del usuario; el repositorio ya existía como privado. GitHub Actions da ~2.000 min/mes gratis en repos privados, suficiente para la Fase 0 | Repositorio público (Actions ilimitado) |
| 2026-12-01 | Revisión de contenidos en capas: comprobación exacta (SymPy, unidades, código, gramática), agente revisor de IA, lectura del acudiente y reportes de usuarios | No hay docentes disponibles en todas las especialidades | Revisión por docentes (refuerzo ocasional cuando sea posible) |
| 2026-12-01 | Agentes redactor y revisor como subagentes de Claude Code en el PC | La revisión ocurre al preparar el contenido y no forma parte del sitio que usan los menores | Revisión con IA dentro del sitio |
| 2026-12-01 | Next.js + Supabase; se posponen NestJS, Prisma y Docker | Gratis hasta la Fase 2 y más simple para una persona que está aprendiendo | Monolito NestJS + PostgreSQL + Prisma (propuesta 1.0) |
| 2026-12-01 | Tutor: Ollama en el PC en la Fase 1; proveedor en la nube que acepte menores en la Fase 2 | Gemini y Groq no permiten servicios dirigidos a menores de 18 años | Gemini o Groq (descartados) |
| 2026-12-01 | El tutor verifica cada resultado con SymPy y nunca muestra uno sin verificar | La IA puede equivocarse en matemáticas | Confiar en la IA |
| 2026-12-01 | Tutor solo para matemáticas, aritmética, física, programación e inglés | Respuestas comprobables y menos consumo de IA | Cualquier materia (propuesta 1.0) |
| 2026-12-01 | Cuenta familiar: ningún menor usa la plataforma solo | Decisión del usuario; Ley 1581 de 2012 | Registro libre de menores |
| 2026-12-01 | Mercado inicial: Colombia | Decisión del usuario | Mundial desde el inicio |
| 2026-12-01 | Nombre provisional: Lerno Academy | Propuesta 1.0 | Otras opciones de nombre (por confirmar dominio y marca) |

## Opciones de pago para después

| Opción | Para qué | Cuándo |
| --- | --- | --- |
| Proveedor de IA en la nube que acepte menores | Tutor de la Fase 2 | Antes de abrir al público |
| Supabase Pro | Si se superan 500 MB o 50.000 usuarios al mes, o para evitar la pausa por inactividad | Según el uso |
| Reconocimiento de fotos de ejercicios | Fase 3 | Según la demanda |
| Dominio | Lerno Academy en `.co` y, si alcanza, `.com` | Al confirmar el nombre |
| Servidor de correo propio (p. ej. Brevo) | Enviar la verificación del adulto a cualquier correo, no solo al equipo del proyecto; mejor entrega y más volumen | Antes de abrir al público (Fase 2). Brevo tiene plan gratuito; solo sería de pago si se supera su cuota diaria |
