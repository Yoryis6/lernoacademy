# Lerno Academy

Plataforma web gratuita de tareas guiadas paso a paso. Un tutor con inteligencia artificial guía al estudiante con preguntas, se apoya en contenidos revisados por personas y comprueba cada cálculo antes de mostrarlo. Los menores siempre usan la plataforma con un adulto acompañante.

**Mercado inicial:** Colombia. **Estado:** propuesta 2.1 para validación (ver `Lerno Academy.docx`).

> Lerno Academy no es una plataforma de venta de cursos ni un mercado educativo.

## Qué la hace distinta

- **Comprensión antes que respuesta:** el tutor no entrega la solución de entrada; pide intentar cada paso y explica los errores.
- **Cálculos verificados:** SymPy comprueba cada resultado antes de que el tutor lo muestre.
- **Adulto acompañante:** el adulto crea y autoriza la cuenta del menor y ve su progreso.
- **Contenidos revisados en capas:** cada ficha pasa por comprobaciones exactas, un agente revisor de IA y la lectura del acudiente antes de publicarse.

## Público

| Perfil | Edad | Cuenta |
| --- | --- | --- |
| Adulto acompañante | Padre, madre o acudiente | Propia |
| Primaria | 10 a 11 años | Creada por el adulto |
| Secundaria y media | 11 a 17 años | Creada por el adulto |
| Adulto que refuerza conocimientos | 18 años o más | Propia |

## Materias del tutor

Matemáticas, aritmética, física, programación e inglés. Los contenidos siguen los referentes del Ministerio de Educación Nacional.

## Revisión de contenidos

No hay docentes disponibles en todas las especialidades, así que cada ficha pasa por estas capas. Si una falla, la ficha vuelve a borrador.

1. **Redacción:** un subagente de Claude Code escribe el borrador en `contenidos/borradores/`.
2. **Comprobación exacta, sin IA:**
   - Matemáticas y aritmética: SymPy recalcula cada resultado.
   - Física: SymPy recalcula y verifica las unidades.
   - Programación: cada fragmento de código se ejecuta en una prueba automática.
   - Inglés: LanguageTool revisa gramática y ortografía.
3. **Agente revisor:** un subagente distinto del redactor revisa errores de concepto, correspondencia con el grado, lenguaje para la edad y que no haya nada inapropiado para menores.
4. **Lectura del acudiente:** el administrador confirma que se entiende y que un estudiante puede seguirla.
5. **Publicación:** la ficha pasa a `contenidos/publicadas/` con la nota «Contenido revisado con herramientas automáticas. Si encuentras un error, repórtalo».
6. **Reportes:** el botón «Reportar un error» devuelve la ficha a revisión.

La revisión con IA ocurre en el computador del administrador al preparar el contenido; no forma parte del sitio que usan los menores. Cuando sea posible, un docente revisa algunas fichas como refuerzo.

## Fases

| Fase | Alcance | Tutor de IA |
| --- | --- | --- |
| 0 · Base técnica | Proyecto, base de datos, cuenta familiar, pruebas | — |
| 1 · Piloto en casa | Matemáticas y aritmética, fichas, consola, tutor, historial, panel del acudiente | Modelo local con Ollama (gratis) |
| 2 · Colombia | Cinco materias, panel editorial, ejercicios, evaluaciones, sitio publicado | Proveedor en la nube que acepte menores (de pago) |
| 3 · Ampliación | Fotos de ejercicios, biblioteca, más materias y países | Por definir |

## Tecnología

| Pieza | Tecnología |
| --- | --- |
| Sitio web | Next.js, React, TypeScript, Tailwind CSS |
| Lógica del servidor | Rutas de servidor de Next.js |
| Base de datos, registro y búsqueda del tutor | Supabase (PostgreSQL, Auth, pgvector) |
| Fórmulas y teclado matemático | KaTeX, MathLive |
| Verificación de cálculos | SymPy con Pyodide |
| Publicación | Vercel |
| Pruebas | Vitest, Playwright, GitHub Actions |
| Redacción y revisión de contenidos | Subagentes de Claude Code, LanguageTool |

NestJS, Prisma y Docker se posponen hasta que el proyecto necesite un servidor propio.

## Estructura del repositorio

```text
lernoacademy/
├── app/              # páginas y rutas de servidor de Next.js
├── componentes/      # piezas visuales reutilizables
├── lib/              # conexión a Supabase, tutor, verificación
├── supabase/
│   ├── migraciones/  # tablas y reglas de seguridad
│   └── semillas/     # datos de prueba
├── contenidos/
│   ├── borradores/   # fichas en redacción o revisión
│   └── publicadas/   # fichas aprobadas
├── .claude/
│   ├── agents/       # subagentes del equipo (incluye redactor y revisor de contenidos)
│   └── skills/       # órdenes /etapa, /ficha, /estado y /auditar
├── docs/             # ROADMAP, DECISIONS, ARCHITECTURE y EVIDENCIAS
├── CLAUDE.md         # reglas del proyecto para Claude Code
├── pruebas/
├── .env.example
├── package.json
└── README.md
```

## Módulos

Autenticación y cuenta familiar · Perfiles · Estructura académica · Contenidos · Tutor · Verificación · Progreso · Panel del acudiente · Administración (Fase 2).

## Configuración

Las variables de entorno se documentan en `.env.example`. Nunca se guardan claves, contraseñas ni tokens en el repositorio.

## Principios

- Código modular y en TypeScript.
- Separación entre presentación, lógica y datos.
- Pruebas automatizadas en cada cambio.
- Accesibilidad: contraste mínimo de 4,5 a 1 y tipografías legibles.
- Privacidad de los menores desde el diseño (Ley 1581 de 2012): datos mínimos, reglas de seguridad por fila y solo el texto del ejercicio se envía a la IA.

## Historial

- **2.1** — revisión de contenidos en capas con agente revisor de IA, en lugar de depender de un docente.
- **2.0** — propuesta unificada: toma la identidad, la estructura académica, el modelo de contenidos y las prácticas de ingeniería de la 1.0, y agrega la viabilidad de costo y legal, el adulto acompañante, la verificación de cálculos y una arquitectura sin servidor propio.
- **1.0** — propuesta inicial, guardada en `propuesta-1.0/`.
