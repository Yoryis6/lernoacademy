---
name: auditar
description: "Pide una auditoría de seguridad y privacidad de Lerno Academy al subagente seguridad, sin modificar nada. Uso: /auditar (o /auditar fase 1)"
disable-model-invocation: true
---
Delega en el subagente `seguridad` una auditoría de: $ARGUMENTS (si está vacío, de todo el proyecto).

Muéstrame su reporte completo (hallazgos por gravedad y veredicto). No corrijas nada: si hay hallazgos, propón qué agente debe corregir cada uno y espera mi aprobación.
