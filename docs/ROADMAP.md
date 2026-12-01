# Hoja de ruta — Lerno Academy

Cada fase se cierra solo con su evidencia en `docs/EVIDENCIAS/etapa-N.md` marcada «Aprobado». Se ejecuta con `/etapa N`.

| Fase | Nombre | Estado |
| --- | --- | --- |
| 0 | Base técnica | No iniciada |
| 1 | Piloto en casa | No iniciada |
| 2 | Colombia | No iniciada |
| 3 | Ampliación | No iniciada |

---

## Fase 0 · Base técnica

**Objetivo:** dejar listo el proyecto para construir, con la cuenta familiar funcionando y protegida.

**Entregables:**
- Proyecto Next.js con TypeScript y Tailwind, con la estructura de carpetas del `README.md`.
- Proyecto de Supabase (plan gratuito) con las tablas `familias`, `perfiles` y `materias`, con RLS.
- Registro del adulto con correo verificado, aceptación de la política de datos y creación de cuentas de estudiantes.
- Pruebas con Vitest y Playwright, e integración continua con GitHub Actions.
- `.env.example` documentado y `.env.local` fuera de git.

**Criterios de aceptación:**
1. `npm run dev` abre la página de inicio en `http://localhost:3000`.
2. Un adulto se registra, verifica su correo y crea la cuenta de un estudiante; el estudiante inicia sesión.
3. Para pasar de la sesión del estudiante a la del adulto se pide la contraseña del adulto.
4. Prueba de permisos: un estudiante no puede leer datos de otro estudiante ni de otra familia; un adulto solo ve su familia.
5. `npm test` pasa y GitHub Actions corre las pruebas en cada envío.
6. Auditoría de `seguridad` sin hallazgos críticos (ninguna clave en el repositorio).

---

## Fase 1 · Piloto en casa

**Objetivo:** que las estudiantes de la casa hagan tareas reales de matemáticas y aritmética con el tutor, acompañadas por un adulto.

**Entregables:**
- Al menos 10 fichas publicadas de matemáticas y aritmética, creadas con `/ficha`.
- Consola con teclado matemático (MathLive) y fórmulas (KaTeX).
- Tutor con Ollama en el PC, con el guardián en una ruta de servidor y verificación con SymPy (Pyodide).
- «Verificar mi solución».
- Historial, dominio por habilidad y panel del acudiente.
- Página de inicio y páginas de la Fase 1 con los textos aprobados (pasos 2 y 3 del plan del sitio).
- Política de tratamiento de datos redactada.

**Criterios de aceptación:**
1. Las 10 fichas tienen su revisión en capas registrada en `contenidos/registro.md`.
2. Con 10 ejercicios de prueba, el tutor guía con preguntas y no entrega la solución de entrada.
3. Con un ejercicio cuya respuesta de la IA sea incorrecta a propósito, el resultado no se muestra (la verificación lo bloquea).
4. Con un tema fuera de las cinco materias, el tutor se niega con amabilidad.
5. Al llegar al límite diario, el tutor avisa y no responde más ese día.
6. Al proveedor de IA solo llega el texto del ejercicio (se comprueba en el registro de la ruta de servidor).
7. El adulto ve el historial y el progreso de cada estudiante de su familia.
8. Las páginas funcionan en celular (390 × 844) y cumplen el contraste mínimo.
9. Las estudiantes de la casa usan el piloto con un adulto y el acudiente anota sus observaciones en `docs/EVIDENCIAS/piloto.md`.

---

## Fase 2 · Colombia

**Objetivo:** abrir la plataforma al público en Colombia.

**Entregables:**
- Física, programación e inglés.
- Proveedor de IA en la nube que acepte menores, verificado por `investigador` y aprobado por el usuario.
- Panel administrativo con el ciclo editorial y los reportes de errores.
- Ejercicios por plantilla, evaluaciones, repaso de temas previos, calculadora gráfica, puntos e insignias.
- Sitio publicado en Vercel con su dominio, encabezados de seguridad y configuración para buscadores (pasos 6 y 7 del plan del sitio).

**Criterios de aceptación:** por definir con `arquitecto` al terminar la Fase 1. Incluirán como mínimo: revisión jurídica hecha, inscripción en el Registro Nacional de Bases de Datos si aplica, costo mensual de la IA estimado y cubierto.

---

## Fase 3 · Ampliación

Fotos de ejercicios, biblioteca de recursos, más materias y otros países (con la revisión de sus leyes). Se planea según la demanda y los recursos.
