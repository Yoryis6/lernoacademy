# Mantenimiento y seguridad (Next.js)

Plan de mantenimiento de Lerno Academy según la «Guía de pruebas y mantenimiento de sitios web» del
2026-12-20, con el mismo nivel de seguridad que TYGUAS y la plantilla de sitios. Está adaptado a
Next.js 16: la app se compila con `npm run build` y se revisa corriendo `next start` (no hay
carpeta `dist` con páginas `.html`).

**Meta:** Lighthouse 100 en las cuatro categorías (los mínimos de `lighthouserc.json` son un piso que
no se baja), cero errores de accesibilidad (WCAG 2.2 AA), cero vulnerabilidades altas, nota A o A+
en cabeceras y TLS, y respaldo comprobado.

## 1. Flujos automáticos

| Flujo | Revisión | Cuándo | Qué hace |
|---|---|---|---|
| `pruebas.yml` | Linter y pruebas | Cada envío a `main` y cada solicitud de cambio | ESLint y Vitest (incluida la prueba de RLS contra Supabase) |
| `mantenimiento.yml` | Compilación y cabeceras | Cada envío | Compila, arranca la app y comprueba HSTS, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP, CSP con nonce (sin `unsafe-inline`, nonce distinto en cada petición), sin `X-Powered-By`, y `noindex` + `no-store` en las páginas de cuenta |
| `mantenimiento.yml` | Código | Cada envío | Semgrep (OWASP Top 10, JavaScript, TypeScript, React, Next.js, secretos) |
| `mantenimiento.yml` | Claves filtradas | Cada envío | Gitleaks en todo el historial (`.gitleaks.toml`) |
| `mantenimiento.yml` | Dependencias | Cada envío | `npm audit --audit-level=low` |
| `mantenimiento.yml` | Base de datos | Lunes y a mano | Tablas sin RLS, permisos peligrosos de `anon`, políticas abiertas y `supabase/verificaciones/permisos_tablas.sql` (todo debe dar `false`) |
| `mantenimiento.yml` | Respaldo | Lunes y a mano | Copia cifrada de la base (30 días en GitHub) |
| `mantenimiento.yml` | Sitio en vivo | Lunes y a mano, **con `SITIO_URL`** | Lighthouse, cabeceras en vivo, TLS, OWASP ZAP pasivo (el activo solo a mano) |
| `mantenimiento-complementario.yml` | Accesibilidad | Cada envío | axe-core (`scripts/accesibilidad.cjs`), WCAG 2.2 AA, en computador y celular, sobre las rutas de `RUTAS_A11Y` |
| `mantenimiento-complementario.yml` | Buscadores | Cada envío | `lang="es"`, título, descripción y `viewport` en las páginas públicas, y `robots.txt` |
| `mantenimiento-complementario.yml` | Dominio | Lunes, **con `SITIO_URL`** | Certificado, vencimiento del dominio, SPF, DMARC, CAA y DNSSEC (se omiten en direcciones provisionales como `vercel.app`) |
| `mantenimiento-complementario.yml` | Vigilancia | Cada día, **con `SITIO_URL`** | El sitio responde y Supabase recibe actividad para que no se pause |
| `dependabot.yml` | Versiones | Cada mes | Propone versiones nuevas de las acciones y de npm (espera 7 días) |

Si algo falla fuera de una solicitud de cambio, se abre una incidencia en GitHub.

## 2. Seguridad en el código

- **CSP con nonce** en `proxy.ts`: cada petición recibe un nonce nuevo y solo corren los scripts que
  Next.js marca con él (`'strict-dynamic'`). Supabase está en `connect-src`; **si se agrega otro
  servicio externo, se suma ahí**.
- Por eso **todas las páginas se arman en el servidor** (`await connection()` e `instant = false` en
  `app/layout.tsx`): una página estática no lleva el nonce y el navegador le bloquearía los scripts
  (comprobado el 20/12/2026).
- No usar atributos `style=""` en los componentes: la CSP los bloquea. Usar clases de Tailwind.
- Las demás cabeceras están en `next.config.ts` (`headers()`), y las páginas de cuenta, ingreso y
  API llevan `X-Robots-Tag: noindex` (también están en `app/robots.txt`).

## 3. Configuración al publicar (con el «sí» del usuario)

Los secretos los pone solo el usuario. En PowerShell, dentro de la carpeta del proyecto:

```powershell
gh variable set SITIO_URL --body "https://DIRECCION-DEFINITIVA"
gh variable set SITIO_PROVISIONAL --body "https://lernoacademy.vercel.app"
gh variable set SUPABASE_URL --body "https://REFERENCIA.supabase.co"
gh variable set SUPABASE_PUBLICA --body "sb_publishable_..."
gh variable set PAGINAS_PRIVADAS --body "cuenta/registro cuenta/estudiantes ingresar/estudiante cuenta/cambiar"
gh secret set SUPABASE_DB_URL      # cadena «Session pooler»
gh secret set RESPALDO_CLAVE       # frase larga para cifrar el respaldo
```

Si el dominio envía correos (Brevo), SPF y DMARC se ponen como indique ese servicio; nunca
`v=spf1 -all`. Registros CAA: los de la plataforma donde se publique.

## 4. Falsos positivos y excepciones revisadas

| Fecha | Revisión | Qué | Por qué se acepta |
|---|---|---|---|
| 2026-12-20 | Accesibilidad | La portada (`/`) no está en `RUTAS_A11Y` | Todavía es la plantilla de `create-next-app` (texto oscuro sobre negro y estilos en línea que la CSP bloquea). Se agrega a la lista cuando se diseñe la portada real |
| 2026-12-20 | Semgrep | `puppeteer-goto-injection` en `scripts/accesibilidad.cjs` | La dirección pasa antes por `PERMITIDA` (solo `localhost:8099`); se marca con `nosemgrep` en esa línea |

## 5. Tareas manuales

| Frecuencia | Tarea |
|---|---|
| Una vez, al publicar | Monitor externo gratis (UptimeRobot o Better Stack) y enviar el sitio a Google Search Console |
| Mensual | securityheaders.com y SSL Labs: nota A o A+ |
| Trimestral | Recorrer la app solo con teclado y con NVDA |
| Trimestral | Revisar la lista de Ley 1581 (sección 6) |
| Anual | Actualizar versiones mayores (Node, Next.js, librerías) |

## 6. Datos personales (Ley 1581 de 2012) — la app guarda datos de menores

- [ ] Política de tratamiento de datos publicada y enlazada en el registro
- [ ] Casilla de autorización expresa, sin marcar por defecto
- [ ] Autorización del adulto acompañante para cada estudiante menor de edad
- [ ] Solo se piden los datos necesarios
- [ ] Canal para consultar, corregir o borrar datos
- [ ] Plan para avisar a la SIC y a los afectados si hay una filtración

## 7. Bitácora

| Fecha | Qué se hizo |
|---|---|
| 2026-12-20 | Mantenimiento activado (pedido del usuario: «Activar todo ya»): CSP con nonce, cabeceras, robots, página 404 en español, dos flujos, Dependabot, Gitleaks, Semgrep y axe-core. Local: 0 violaciones de accesibilidad en 5 rutas, cabeceras OK, linter OK. Las pruebas de Vitest fallan porque el proyecto de Supabase está **pausado** (plan gratis, sin uso desde el 2/12/2026); reactivarlo lo decide el usuario |
