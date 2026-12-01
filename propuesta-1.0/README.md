

# Lerno Academy

Plataforma web gratuita de apoyo académico, aprendizaje autónomo y práctica educativa, orientada inicialmente a estudiantes de Colombia y personas adultas que desean reforzar sus conocimientos.

## Descripción

Lerno Academy permite consultar contenidos académicos, comprender diferentes materias, desarrollar tareas con orientación inteligente y practicar mediante ejercicios y evaluaciones interactivas.

La plataforma integra contenidos educativos revisados por especialistas con herramientas de inteligencia artificial.

**Lerno Academy no es una plataforma de venta de cursos ni un marketplace educativo.**

## Objetivos

- Facilitar el acceso gratuito a recursos académicos.

- Organizar contenidos por nivel, grado, materia y tema.

- Ofrecer un tutor académico con inteligencia artificial.

- Orientar la resolución de tareas.

- Generar ejercicios y evaluaciones.

- Registrar el progreso de aprendizaje.

- Facilitar el aprendizaje autónomo de jóvenes y adultos.

## Público objetivo

- Educación básica primaria.

- Educación básica secundaria.

- Educación media.

- Personas adultas interesadas en reforzar conocimientos.

## Funcionalidades principales

- Registro y autenticación obligatorios.

- Perfiles académicos.

- Catálogo de materias y contenidos.

- Lecciones educativas.

- Tutor inteligente.

- Asistente de tareas.

- Generación de ejercicios.

- Evaluaciones.

- Seguimiento académico.

- Biblioteca de recursos.

- Panel administrativo.

## Decisiones de producto

| Característica | Definición |

|---|---|

| Acceso | Gratuito y abierto |

| Registro | Obligatorio |

| Inteligencia artificial | Integración completa por capacidades |

| Contenidos | Modelo híbrido |

| Interpretación de imágenes | Fase posterior |

| Plataforma | Web responsive |

| Mercado inicial | Colombia |

## Stack tecnológico

### Frontend

- Next.js

- React

- TypeScript

- Tailwind CSS

### Backend

- NestJS

- TypeScript

- API REST

### Datos

- PostgreSQL

- Prisma ORM

- pgvector

### Inteligencia artificial

- Proveedor de modelos mediante API.

- Recuperación aumentada de información (RAG).

- Generación controlada de ejercicios.

- Evaluación y retroalimentación.

### Calidad

- Vitest o Jest.

- Playwright.

- GitHub Actions.

- Docker.

## Arquitectura

El proyecto utilizará una arquitectura de monolito modular.

Los módulos principales serán:

- Authentication

- Users

- Academic

- Content

- Exercises

- Assessments

- Progress

- AI

- Administration

## Estructura del repositorio

```text

lerno-academy/

├── apps/

│   ├── web/

│   └── api/

├── packages/

│   ├── ui/

│   ├── types/

│   ├── validation/

│   └── config/

├── database/

├── docs/

├── infrastructure/

├── tests/

├── [README.md](http://README.md)

└── package.json

```

## Desarrollo

El desarrollo deberá realizarse por fases:

1. Infraestructura y autenticación.

2. Perfiles y estructura académica.

3. Gestión de materias y contenidos.

4. Tutor inteligente.

5. Asistente de tareas.

6. Ejercicios y evaluaciones.

7. Seguimiento académico.

8. Administración.

9. Pruebas y despliegue.

## Configuración

Las variables de entorno se documentarán en `.env.example`.

No se deben almacenar claves privadas, credenciales ni tokens en el repositorio.

## Principios de desarrollo

- Código modular y mantenible.

- TypeScript en frontend y backend.

- Separación entre presentación, lógica y persistencia.

- Validación de datos.

- Seguridad desde el diseño.

- Pruebas automatizadas.

- Documentación técnica.

- Accesibilidad.

- Privacidad de los usuarios.

- Contenidos académicos revisados.

## Consideraciones educativas

Los contenidos deberán adaptarse a los referentes educativos colombianos cuando corresponda.

Las respuestas generadas por inteligencia artificial serán herramientas de apoyo y no sustituirán la revisión académica de los contenidos oficiales de la plataforma.

## Seguridad y privacidad

El desarrollo deberá considerar la legislación colombiana aplicable en materia de protección de datos personales, especialmente cuando se trate información de niños, niñas y adolescentes.

## Estado del proyecto

**Etapa:** Diseño y especificación técnica.

**Versión:** 1.0

**Estado:** Preparación para desarrollo.