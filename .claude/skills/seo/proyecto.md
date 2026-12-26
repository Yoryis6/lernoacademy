# Ficha de posicionamiento: Lerno Academy (nombre provisional)

Resumen de `CLAUDE.md` para la skill `seo`. Si algo no coincide, manda `CLAUDE.md`; corrige esta ficha.

- **Etapa:** en desarrollo, solo en el PC
- **Dirección oficial:** por definir
- **Público:** padres, madres y acudientes en Colombia; el estudiante no usa la plataforma solo
- **Acción principal:** «Crear cuenta familiar gratis»; secundaria, «Ver un ejemplo»
- **Zona e idioma:** Colombia, español. Otros países en la Fase 3: ahí sí se revisan `otro-mercado` e `idiomas`
- **Páginas privadas (nunca en buscadores):** `/cuenta`, `/ingresar` y `/api`
- **Compilar y revisar:** `npm run build` y luego `npm start` (Next.js). Metadatos en `app/`, reglas en `app/robots.txt` y cabeceras en `next.config.ts`
- **Datos disponibles:** ninguno de visitas (sin publicar).

## Límites propios de este proyecto
- Servicio para menores: los textos se dirigen al adulto. Nunca datos, fotos ni testimonios de estudiantes.
- Solo se posicionan fichas de `contenidos/publicadas/`, que ya pasaron la revisión en capas.
- No prometer notas ni resultados, ni decir que el contenido lo revisó un docente si no es cierto.
- CSP con `nonce`: los JSON-LD deben respetarla; sin `style=""`. No volver estáticas las páginas.
- `AGENTS.md` es de Next.js: no se toca.

## Por dónde empezar
- Esperar a que la portada esté diseñada (hoy es la de ejemplo) y luego `/seo tecnico`.
- `/seo frases-reales` y `/seo intencion` para elegir los primeros temas.
