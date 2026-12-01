---
name: ficha
description: "Crea una ficha de tema con la revisión en capas (redactor, comprobación exacta, revisor y lectura del acudiente). Uso: /ficha matematicas 9 ecuaciones cuadráticas"
disable-model-invocation: true
---
Argumentos: $ARGUMENTS

La primera palabra es la materia, la segunda el grado y el resto es el tema (puede tener varias palabras). Si falta alguno, pregúntamelo. Sigue `CLAUDE.md` en todo momento.

1. **Validación:** la materia debe ser matemáticas, aritmética, física, programación o inglés, y estar activa en la fase actual de `docs/ROADMAP.md`. Si no, detente y avísame. Si ya existe una ficha de ese tema en `contenidos/`, muéstramela y pregunta si la rehago.
2. **Redacción:** delega en `redactor-contenidos` el borrador en `contenidos/borradores/`.
3. **Revisión:** delega en `revisor-contenidos` la comprobación exacta y la lista fija. Pásale solo la ruta de la ficha, no el razonamiento del redactor.
4. **Correcciones:** si el veredicto es «Vuelve a borrador», devuelve la ficha a `redactor-contenidos` con las observaciones y repite el paso 3. **Máximo 2 rondas de corrección**; si sigue sin pasar, detente y muéstrame las observaciones.
5. **Lectura del acudiente:** si pasa, muéstrame la ficha completa (sin la sección «Comprobaciones») y el resultado de la revisión. Pregúntame: ¿se entiende?, ¿un estudiante de ese grado la puede seguir? **Espera mi aprobación.**
6. **Publicación:** con mi aprobación, mueve la ficha a `contenidos/publicadas/<materia>/`, pon `estado: publicada` y la fecha. Si te pido cambios, vuelve al paso 2 con mis observaciones.
7. **Registro:** agrega una línea a `contenidos/registro.md` (créalo si no existe) con: fecha, materia, grado, tema, rondas de corrección y estado final.

Activa solo los agentes necesarios para ahorrar el uso del plan.
