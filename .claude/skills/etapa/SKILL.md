---
name: etapa
description: "Ejecuta una fase del ROADMAP de Lerno Academy con el equipo de subagentes. Uso: /etapa 0"
arguments: [numero]
disable-model-invocation: true
---
Ejecuta únicamente la fase $numero de `docs/ROADMAP.md`. Sigue `CLAUDE.md` en todo momento.

1. **Requisito:** si $numero es mayor que 0, revisa que exista `docs/EVIDENCIAS/etapa-<anterior>.md` con resultado «Aprobado». Si no existe, detente y avísame.
2. **Investigación:** delega en `investigador` la verificación de documentación oficial, versión instalada, costo y condiciones con menores de todo lo que use esta fase.
3. **Plan:** delega en `arquitecto` un plan de pasos pequeños con archivos, comandos explicados, pruebas y riesgos. Muéstramelo y **espera mi aprobación**. No sigas sin ella.
4. **Implementación:** con mi aprobación, delega en `desarrollador` (código) y en `disenador` (textos y diseño) según el paso. Explícame cada comando antes de ejecutarlo.
5. **Cierre:** delega en `seguridad`. Si dice «No se puede cerrar la etapa», vuelve al paso 4 con sus hallazgos. Luego delega en `qa` para que guarde la evidencia en `docs/EVIDENCIAS/etapa-$numero.md`.
6. **Registro:** actualiza `docs/ROADMAP.md` (estado de la fase) y la sección 7 de `CLAUDE.md`, y resume: qué se hizo, evidencia real, qué falta y qué necesita mi aprobación.

Activa solo los agentes necesarios para ahorrar el uso del plan.
