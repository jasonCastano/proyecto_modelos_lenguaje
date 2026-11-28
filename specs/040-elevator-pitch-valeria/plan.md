# Implementation Plan: Elevator pitch de Valer-IA a dos voces, sobre la web

**Branch**: `040-elevator-pitch-valeria` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/040-elevator-pitch-valeria/spec.md`

## Summary

Un pitch en vivo de 2 minutos como máximo, en español y en inglés, que Jason y Roberto dicen mientras recorren la
aplicación web de Valer-IA. La fuente única es un guion estructurado, `docs/elevator-pitch/guion.toml`, con los
bloques bilingües: marca de tiempo, quién habla, quién maneja la pantalla, ruta y acción, texto en los dos
idiomas, pausas, tecnicismo, fuentes de cada cifra y si se puede recortar. Lo sigue el mismo patrón del video pitch
(`video/pitch/guion.toml` validado por `pml pitch validate`).

Un módulo pequeño, `live_pitch.py`, con dos órdenes (`pml pitch live-validate` y `pml pitch live-render`):

- valida las reglas de la spec que se pueden medir: duración por palabras, paridad de bloques entre idiomas,
  rutas existentes, palabras de moda prohibidas, número de tecnicismos, cifras con fuente que las contiene y
  declaraciones de la constitución;
- genera en Markdown el guion de cada idioma, las tarjetas de apoyo y las versiones de 10 s y 60 s.

La recomendación de duración, la lista de verificación de la demo, el plan B y las preguntas probables se escriben a
mano en `docs/elevator-pitch/README.md`. El reparto sigue la constitución §7 y la división de
`docs/rubrica_modulo3.md` §3: Roberto cuenta la historia y explica el agente; Jason explica los datos y la búsqueda
y guía la demo.

## Technical Context

**Language/Version**: Python ≥ 3.14 (como todo el proyecto); el contenido es Markdown y TOML.

**Primary Dependencies**: solo la biblioteca estándar (`tomllib`, `re`, `dataclasses`); `argparse` del CLI `pml`
existente. Ninguna dependencia nueva.

**Storage**: archivos versionados en `docs/elevator-pitch/` (texto plano, sin LFS).

**Testing**: `pytest` (`tests/unit/test_live_pitch.py`) con guiones TOML sintéticos en `tmp_path`; sin red.
Ensayos cronometrados manuales registrados en el README del pitch.

**Target Platform**: la aplicación web existente (`make app` o despliegue), en modo demostración o con el modelo.

**Project Type**: documentación con un validador de CLI.

**Performance Goals**: validar y generar en menos de 1 s.

**Constraints**:

- duración ≤ 120 s por idioma a 125 palabras por minuto en español y 135 en inglés, con las pausas;
- sin cambios en la web, la API ni el agente;
- sin tocar la spec 039 en curso (worktree aparte);
- cifras verificables en el repositorio.

**Scale/Scope**: unos 8 bloques, 2 idiomas, 3 versiones (10 s, 60 s, 2 min) y 2 presentadores.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio o regla | Cómo lo cumple | Estado |
|---|---|---|
| I. Autoría | Lo presentan y aprueban Jason y Roberto (FR-015); el uso de Claude Code se declara en el README del pitch | ✅ |
| II. Reproducibilidad | `uv run pml pitch live-validate` y `live-render`; sin red ni claves | ✅ |
| IV. Anclado y trazable | Cada cifra lleva `sources` y el validador comprueba que la cifra esté en ese archivo | ✅ |
| V. Evaluación antes de afirmar | Las cifras salen de evaluaciones ya publicadas (`docs/evaluacion_*.md`, README); no se afirma nada nuevo | ✅ |
| VII. Simplicidad | Un módulo con la biblioteca estándar; las reglas que no se pueden medir quedan en la lista de ensayo | ✅ |
| VIII. Bus factor 2 | Cada presentador tiene tarjetas de las dos partes; el README dice cómo darlo una sola persona | ✅ |
| IX. Transparencia en IA | El README del pitch declara la asistencia de Claude Code | ✅ |
| §3.7 / §10 Valer-IA | El guion dice «asistente con IA de un proyecto académico», «no es un canal oficial de Manuelita» y «datos sintéticos» en la planificación; el validador exige las tres | ✅ |
| §3.8 Pruebas | Pruebas unitarias del validador; `make check` verde | ✅ |
| §4.3 Commits | Sin commits ni PR sin autorización; sin coautores | ✅ |
| Constitución en el mismo commit | No cambia la arquitectura, la tecnología ni el proceso: añade un documento y un validador del mismo tipo que `pml pitch validate`. No requiere enmienda; se añade una línea al README | ✅ |

Sin violaciones; no hay tabla de complejidad.

**Re-check tras el diseño (Fase 1)**: sigue sin violaciones.

- El storyboard (research R5) declara IA y que no es un canal oficial en el gancho o el cierre, y «datos
  sintéticos» en `/planificacion`.
- Las cifras dichas en voz tienen fuente exacta (R8). La exactitud de herramientas se deja fuera porque la web
  (88,4 %) y el documento de evaluación (90,7 %) no coinciden.
- Voz y avatar no se usan en el pitch (R7), así que no hay dependencias nuevas de servicios.

## Project Structure

### Documentation (this feature)

```text
specs/040-elevator-pitch-valeria/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── guion-toml.md          # formato del guion bilingüe
│   └── live-pitch-cli.md      # órdenes live-validate y live-render
├── checklists/requirements.md
└── tasks.md                   # /speckit-tasks
```

### Source Code (repository root)

```text
docs/elevator-pitch/
├── README.md                  # recomendación de duración, reparto, ensayo, plan B, preguntas, aprobación
├── guion.toml                 # fuente única bilingüe (a mano)
├── guion.es.md                # generado: guion de 2 min en español
├── guion.en.md                # generado: guion de 2 min en inglés
├── tarjetas.md                # generado: tarjetas por presentador y bloque (ES y EN)
└── versiones-cortas.md        # generado: 10 s y 60 s (ES y EN)

src/proyecto_modelos_lenguaje/
├── live_pitch.py              # load, validate, render (biblioteca estándar)
└── cli.py                     # pml pitch live-validate | live-render

tests/unit/test_live_pitch.py
README.md                      # enlace al pitch en vivo, en la sección del video pitch
```

**Structure Decision**: se sigue el patrón del video pitch: guion TOML como fuente única, validador en el paquete y
orden bajo `pml pitch`. Los Markdown generados se versionan para leerlos en GitHub; `live-validate` falla si están
desactualizados respecto del TOML.

## Complexity Tracking

No aplica.
