# Pruebas de seguridad

## 5. Pentesting manual (guía OWASP Top 10 y PTES, 23-12-2026)

Lo automático (sección 1 y `docs/mantenimiento.md`) encuentra fallas conocidas; los errores de **lógica del negocio** solo se ven probando a mano. Repetir cada trimestre y después de cada módulo nuevo.

**Antes de empezar:** nunca se ataca el sitio en vivo sin respaldo. Usa una copia de pruebas (una vista previa del sitio o un servidor local) y descarga el último respaldo (sección 5 de `docs/mantenimiento.md`). La copia no debe quedar indexada ni abierta al público.

| # | Paso | Cómo | Qué debe pasar |
|---|---|---|---|
| P1 | Reconocimiento | Lanza el mantenimiento a mano y revisa el informe de ZAP pasivo; con la extensión Wappalyzer mira qué tecnologías y versiones se ven desde afuera | No se ven versiones del servidor ni rutas internas; las librerías están al día (Retire.js en verde) |
| P2 | Escaneo activo | `gh workflow run "Mantenimiento automatico" -f escaneo_activo=true -f objetivo_activo=<copia>` | ZAP sin alertas de inyección SQL ni XSS |
| P3 | Cabeceras y cifrado | https://developer.mozilla.org/en-US/observatory y https://www.ssllabs.com/ssltest/ con el dominio | Observatory A+ y SSL Labs A o mejor |
| P4 | Control de acceso (IDOR) | Crea dos cuentas de prueba (A y B). Con A, abre F12 → **Red**, copia una petición que trae datos de A y repítela cambiando el identificador por uno de B (F12 → clic derecho → «Editar y reenviar» en Firefox, o «Copiar como fetch» en Chrome y pegar en la consola) | Error o respuesta vacía; nunca los datos de B |
| P5 | Manipulación de valores | Con F12 → Red, repite una petición que guarda algo cambiando valores que el usuario no debería decidir (precio, total, estado, rol, autor, fecha) | El servidor ignora o rechaza esos valores |
| P6 | Fuerza bruta | Intenta entrar con una contraseña o PIN equivocado varias veces seguidas | Se bloquea tras pocos intentos y avisa cuánto esperar |
| P7 | Sesión | Cierra sesión y repite una petición vieja copiada desde F12; deja la sesión sin uso más del tiempo de vencimiento | La petición vieja ya no funciona; la sesión vencida pide entrar de nuevo |
| P8 | Peticiones desde otro sitio (CSRF) | Revisa en F12 → Red si la sesión viaja en una cookie o en una cabecera puesta por el código | Con cabecera (o cookie `SameSite`) un sitio ajeno no puede actuar por el usuario |
| P9 | Inyección y XSS | En cada campo escribe `' OR '1'='1`, `<script>alert(1)</script>` y `<img src=x onerror=alert(2)>` | Se guardan y se ven como texto; ninguna alerta ni error con detalles de la base |
| P10 | Mensajes de error | Fuerza errores (campos vacíos, valores enormes, direcciones que no existen) | Mensajes claros en español, sin rutas del servidor, consultas SQL ni trazas |
| P11 | Archivos | Si hay subida de archivos: sube un `.html` o `.php` renombrado a `.jpg` y uno muy grande | Se rechazan; nunca se ejecutan ni se sirven como página |
| P12 | Archivos olvidados | Abre `/.git/config`, `/.env`, `/backup.zip`, `/dump.sql` en el sitio | Error 404 o 403 (también lo revisa el mantenimiento cada lunes) |

**Corrección:** anota cada hallazgo en la bitácora de `docs/mantenimiento.md` con su gravedad: **Crítica** (datos de otros o control total; se corrige ya y no se publica nada más), **Alta** (se corrige esta semana), **Media** (este mes) o **Baja** (cuando se pueda). Para inyecciones: consultas con parámetros (las funciones de Supabase ya lo hacen); para XSS: pintar con `textContent` o `esc()`, nunca `innerHTML` con datos del usuario; para permisos: la regla va en la base (RLS o la función), no en la página.

**Volver a probar:** después de corregir, repite exactamente la misma prueba y agrégala a `supabase/tests/permisos.sql` o al mantenimiento para que no vuelva a pasar.

