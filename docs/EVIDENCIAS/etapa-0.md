# Evidencias — Fase 0 · Base técnica

**Estado:** En progreso. Este registro recoge las comprobaciones reales a medida
que se cierran los bloques. El resultado final («Aprobado») lo fija `qa` al
cerrar la etapa, tras la auditoría de `seguridad` y completar el Bloque C.

Fecha de las comprobaciones: 2026-12-01.

---

## Entorno verificado

- Node v24.22.3, npm 11.19.1, Git 2.56.1, Python 3.13.15.
- Next.js 16.4.6, React 19.3.0, TypeScript 5.9.3, Tailwind CSS 4.3.3.

## Bloque A — Repositorio y esqueleto

- `npm run dev` responde **HTTP 200** en `http://localhost:3000` (criterio 1).
- Repositorio privado `Yoryis6/lernoacademy` conectado como `origin` (rama `main`).
- `.gitignore` excluye `.env.local`, `.env*.local`, `node_modules`, `.next`,
  `next-env.d.ts`. Sin claves en el repositorio.

## Bloque B — Supabase, base de datos y RLS

- Tablas `familias`, `perfiles`, `materias` creadas. Verificación de RLS
  (consulta a `pg_class`):

  | tabla | rls_activado | num_politicas |
  | --- | --- | --- |
  | familias | true | 2 |
  | materias | true | 1 |
  | perfiles | true | 2 |

- Semilla: `materias` tiene **2 filas** (Matemáticas, Aritmética). Conteo exacto
  `Content-Range: 0-1/2`.
- Conexión verificada por REST: la clave publicable (rol navegador) lee el
  catálogo con **HTTP 200**; la clave secreta autentica desde servidor con
  **HTTP 200**.

## Bloque D — Pruebas e integración continua

- `npm test` (Vitest): **8 pruebas pasan (2 archivos)**, incluida la de
  aislamiento RLS (criterio 4). La prueba crea dos familias con adulto y
  estudiante (correos `@pruebas.lerno.invalid`), comprueba el aislamiento y las
  denegaciones de columna, y limpia los datos creados.
- GitHub Actions: workflow `Pruebas` en **verde** en cada envío a `main`
  (ejecución 46774010951: ESLint + Vitest, exit 0), con las claves en «secrets».
  Criterio 5 cumplido.
- Verificación de permisos de tabla (`supabase/verificaciones/permisos_tablas.sql`):
  ni `anon` ni `authenticated` pueden TRUNCATE, INSERT ni DELETE.

  | rol | tabla | puede_truncate | puede_insert | puede_delete |
  | --- | --- | --- | --- | --- |
  | anon | familias | false | false | false |
  | anon | materias | false | false | false |
  | anon | perfiles | false | false | false |
  | authenticated | familias | false | false | false |
  | authenticated | materias | false | false | false |
  | authenticated | perfiles | false | false | false |

---

## Pendiente para cerrar la Fase 0

- Bloque C (cuenta familiar): registro del adulto con correo verificado,
  creación de estudiantes y cambio de sesión con contraseña del adulto
  (criterios 2 y 3).
- Bloque D2 (Playwright): prueba E2E de registro e inicio de sesión (después del C).
- Auditoría de `seguridad` sin hallazgos críticos (criterio 6).
- Cierre por `qa` con el resultado «Aprobado».
