# Tasks: Elevator pitch de Valer-IA a dos voces, sobre la web

**Input**: documentos de diseño en `specs/040-elevator-pitch-valeria/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md),
[contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: se incluyen pruebas unitarias del validador, porque la constitución §3.8 exige pruebas para el código
nuevo. El contenido del pitch se valida con `pml pitch live-validate` y con ensayos cronometrados.

**Dónde se trabaja**: en el worktree `D:\proyecto_modelos_lenguaje-034`, rama `040-elevator-pitch-valeria`. No se
toca `D:\proyecto_modelos_lenguaje`, donde se implementa la spec 039.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (otro archivo, sin depender de tareas pendientes)
- **[Story]**: la historia de usuario de la tarea (US1–US4)

---

## Phase 1: Setup

- [X] T001 Crear `docs/elevator-pitch/` con `README.md` de esqueleto. Secciones vacías: Recomendación de duración,
  Reparto, Antes de presentar, Plan B, Preguntas probables, Una sola persona, Ensayos, Aprobación y Uso de IA.
- [X] T002 [P] Leer `_add_pitch_parser` en `src/proyecto_modelos_lenguaje/cli.py` (línea ~1010) y
  `video/pitch/guion.toml` para reutilizar sus convenciones (`--root`, `--json`, códigos de salida). Leer también
  `ROUTES` en `web/src/lib/router.ts`. No hay cambios en esta tarea.

---

## Phase 2: Foundational (validador y generador; bloquea todas las historias)

**Purpose**: `live_pitch.py` y las órdenes `pml pitch live-validate` / `live-render`, con sus pruebas.

### Tests (primero; deben fallar)

- [X] T003 Crear `tests/unit/test_live_pitch.py` con un guion TOML sintético mínimo válido en `tmp_path` (4
  bloques, los dos idiomas, cifras con fuente en un archivo de prueba). Casos:
  - `load` lee todos los campos de data-model.md;
  - `validate` da `ok` y calcula la duración con la fórmula «Σ (palabras / wpm × 60) + Σ pausas + Σ `demo_s`»,
    con `/` = 0,5 s y `//` = 1 s;
  - `start` de cada bloque = suma de las duraciones anteriores.
- [X] T004 Añadir en `tests/unit/test_live_pitch.py` un caso que falla por cada regla de error del contrato:
  - `duration` (fuera de `min_seconds`=105 … `max_seconds`=120);
  - `parity` (un `text.en` vacío con `--lang all`);
  - `route` (ruta que no está en `ROUTES`);
  - `driver` («`driver` DEBE ser distinto de `speaker`»);
  - `alternation` (`speaker` alterna menos de 3 veces);
  - `buzzword` (una palabra de la lista de research R6, por raíz y sin mayúsculas, en cada idioma);
  - `technical_count` («entre 2 y 4 bloques con `technical`»);
  - `figure_missing` (secuencia de dígitos del texto sin `Figure`, salvo `allowed_years`);
  - `figure_source` (dígitos de `value` ausentes en `source`, o `source` inexistente);
  - `disclosure` («proyecto académico», «no es un canal oficial», «datos sintéticos» en el bloque de
    `/planificacion`; «academic project», «not an official», «synthetic data» en inglés);
  - `opening` (el primer bloque empieza con «Somos», «Nosotros», «Nuestro equipo» o «We are»);
  - `short_duration` (versión `10s` > 10 s o `60s` > 60 s);
  - `stale_render` (hash del TOML distinto al del encabezado del Markdown);
  - `question_missing` (ningún bloque en `/agente` con `question`).
- [X] T005 Añadir en `tests/unit/test_live_pitch.py` las pruebas de:
  - `--lang es`: los textos `en` vacíos no dan error;
  - `render`: escribe los 4 Markdown con el encabezado
    `<!-- generado por pml pitch live-render desde guion.toml vX.Y.Z (sha256 …) -->` y no escribe nada si hay
    errores;
  - el estado: `borrador` sin `approved_by`; `aprobado` con `approved_by` y `approved_on`;
  - los avisos: bloque > 25 s, `emphasis` ausente del texto, guion sin aprobar.

### Implementación

- [X] T006 Crear `src/proyecto_modelos_lenguaje/live_pitch.py` con dataclasses `PitchScript`, `Block`, `Figure`,
  `ShortVersion` y `LiveReport`, y `load(root) -> PitchScript` con `tomllib`, según
  [contracts/guion-toml.md](contracts/guion-toml.md). `LivePitchError` si el TOML no se puede leer.
- [X] T007 Implementar en `src/proyecto_modelos_lenguaje/live_pitch.py`:
  - `words(text)` y `seconds(text, wpm)`, que cuentan palabras sin las marcas `/` y `//` y suman las pausas;
  - `routes(repo)`, que lee `ROUTES` de `web/src/lib/router.ts` con una expresión regular;
  - la lista `BUZZWORDS` de research R6 por idioma.
- [X] T008 Implementar `validate(root, repo, lang="all") -> LiveReport` en
  `src/proyecto_modelos_lenguaje/live_pitch.py`, con todas las reglas de T004 y la salida JSON del contrato
  (`seconds`, `words`, `blocks[].start`, `short`, `technical`, `status`, `errors[{block, rule, detail}]`,
  `warnings`).
- [X] T009 Implementar `render(root, repo) -> list[Path]` en `src/proyecto_modelos_lenguaje/live_pitch.py`.
  - Valida antes, ignorando solo `stale_render`, y escribe `guion.es.md`, `guion.en.md`, `tarjetas.md` y
    `versiones-cortas.md` con el encabezado de hash.
  - Formato de [contracts/live-pitch-cli.md](contracts/live-pitch-cli.md): tabla de resumen; por bloque, la
    acción, el texto con `/` y `//`, el énfasis en **negrita**, el tecnicismo, las cifras con su fuente y si es
    recortable.
- [X] T010 Añadir `live-validate` (`--root`, `--repo`, `--lang`, `--json`) y `live-render` (`--root`, `--repo`) al
  parser de `pml pitch` en `src/proyecto_modelos_lenguaje/cli.py`. Códigos de salida: 0 si no hay errores, 1 si los
  hay, 2 si el TOML no se lee. Sin `--json`, tabla por bloque con inicio, duración, quién habla, quién maneja, ruta
  y los errores.
- [X] T011 Correr `uv run pytest tests/unit/test_live_pitch.py` y `uv run ruff check src tests` y dejarlos en verde.

**Checkpoint**: el validador funciona con guiones sintéticos; se puede escribir el guion real.

---

## Phase 3: User Story 1 - Pitch de 2 minutos en español, sincronizado con la web (P1) 🎯 MVP

**Goal**: el guion en español, de 1:45 a 2:00, con 7 bloques sincronizados con la web y repartidos entre Jason y
Roberto.

**Independent Test**: `uv run pml pitch live-validate --lang es` da `ok`. Dos personas lo leen cronometradas sobre
la web en modo demostración y terminan en 2:00 o menos, sin pantallas vacías (quickstart B y C).

- [X] T012 [US1] Crear `docs/elevator-pitch/guion.toml` con la cabecera:
  - `version = "1.0.0"`, `min_seconds = 105`, `max_seconds = 120`, `wpm = {es = 125, en = 135}`;
  - `framework = "Strategic Narrative + Sparkline"`, `hook_type = "Contrast"`, `star_moment = "demo-fuentes"`,
    `allowed_years = ["1864"]`;
  - `presenters.jason` y `presenters.roberto` con nombre completo y rol (research R2);
  - `approved_by = ""`.
- [X] T013 [US1] Escribir en `docs/elevator-pitch/guion.toml` los 7 bloques del storyboard de research R5, en
  español: `gancho`, `problema-promesa`, `demo-fuentes`, `datos`, `agente`, `planificacion` y `cierre`.
  - Cada uno con `beat`, `speaker`, `driver`, `route`, `action.es` (etiquetas exactas de la UI de research R5),
    `text.es` con pausas `/` y `//`, `emphasis`, `demo_s`, `cuttable` (solo `datos` y `agente` en `true`) y
    `card.es` (de 1 a 3 ideas).
  - Reglas de la skill `elevator-pitch-techniques`: gancho por contraste en los primeros 8 s, que no empiece por
    el equipo; el cliente como héroe; frases cortas para decir en voz alta; cierre con invitación concreta
    (escribirle por WhatsApp).
- [X] T014 [US1] Añadir los 4 `technical.es` de research R8 (medallion en `datos`, búsqueda semántica en
  `demo-fuentes`, enrutador y citas en `agente`, programación lineal en `planificacion`) en
  `docs/elevator-pitch/guion.toml`. Cada uno con su explicación en palabras simples en la misma frase o la
  siguiente.
- [X] T015 [US1] Añadir las `figures` de cada cifra dicha en voz en `docs/elevator-pitch/guion.toml`: 557 y 26
  (`README.md`) y 15.211 si se usa (`README.md`). Sin la exactitud de herramientas (research R8).
- [X] T016 [US1] Comprobar las declaraciones en el texto español de `docs/elevator-pitch/guion.toml`: «proyecto
  académico» y «no es un canal oficial» (gancho o cierre) y «datos sintéticos» en `planificacion`. Ajustar hasta que
  `uv run pml pitch live-validate --lang es` dé `ok` con `seconds.es` entre 105 y 120.
- [X] T017 [US1] Con `make app` en el worktree, probar en `/agente?vista=tecnica`:
  - en modo demostración (sin `DEEPSEEK_API_KEY`), «¿Qué es la certificación BONSUCRO?»;
  - en modo real, si hay clave, «Compro azúcar para mi empresa, ¿qué certificaciones tienen?».

  Registrar en `question.es` y `question_mode` de `demo-fuentes`, en `docs/elevator-pitch/guion.toml`, la pregunta
  que respondió con fuentes visibles. Recorrer cada `route` y `action` del guion y corregir las etiquetas que no
  coincidan (FR-014, quickstart B).
- [X] T018 [US1] Correr `uv run pml pitch live-render`. Revisar `docs/elevator-pitch/guion.es.md` leyéndolo en voz
  alta: frases naturales, sin trabalenguas, pausas donde se respira.
- [X] T019 [US1] Llenar en `docs/elevator-pitch/README.md` la sección Reparto con la tabla de research R2 y R5
  (quién habla, quién maneja, por qué) y la tabla vacía de Ensayos (fecha, idioma, tiempo, silencios > 3 s,
  notas).

**Checkpoint**: el pitch en español se puede ensayar.

---

## Phase 4: User Story 2 - El mismo pitch en inglés (P2)

**Goal**: la versión en inglés con los mismos bloques, voces y pantallas.

**Independent Test**: `uv run pml pitch live-validate` (con `--lang all`) da `ok` y `seconds.en` está entre 105 y
120.

- [X] T020 [US2] Escribir `text.en`, `action.en`, `card.en` y `technical.en` de los 7 bloques en
  `docs/elevator-pitch/guion.toml`. Debe ser una adaptación para decir en voz alta, no una traducción literal
  (research R10), con «academic project», «not an official» y «synthetic data».
- [X] T021 [US2] Añadir `question.en` en `demo-fuentes` de `docs/elevator-pitch/guion.toml`:
  - «What certifications does Manuelita's sugar have?» en modo real;
  - «What is the BONSUCRO certification?» en modo demostración.

  Probarla en `/agente` y comprobar que responde en inglés con fuentes.
- [X] T022 [US2] Revisar si la spec 039 ya está en `main` (`git fetch && git log origin/main --oneline | grep 033`).
  - Si está, poner en `action.en` del primer bloque abrir la web con `?lang=en`.
  - Si no, añadir en `docs/elevator-pitch/README.md` la nota «presentar en inglés sobre la web en español».
- [X] T023 [US2] Correr `uv run pml pitch live-validate` y `live-render`. Leer `docs/elevator-pitch/guion.en.md` en
  voz alta y ajustar el ritmo.

**Checkpoint**: los dos idiomas validan y están generados.

---

## Phase 5: User Story 3 - Recomendación de duración y versiones cortas (P2)

**Goal**: la recomendación razonada y las versiones de 10 s y 60 s en los dos idiomas.

**Independent Test**: `live-validate --json` da `short.10s` ≤ 10 y `short.60s` ≤ 60 en los dos idiomas. El README
permite decidir qué versión usar en cada contexto sin más información.

- [X] T024 [P] [US3] Añadir `[[short]]` `10s` en `docs/elevator-pitch/guion.toml`: `context` «pasillo o
  presentación rápida», `speakers = ["roberto"]`, `keeps = ["gancho", "problema-promesa"]`, `text.es` y `text.en`
  de una frase con la plantilla del one-liner de la skill.
- [X] T025 [P] [US3] Añadir `[[short]]` `60s` en `docs/elevator-pitch/guion.toml`: `keeps = ["gancho",
  "problema-promesa", "demo-fuentes", "planificacion", "cierre"]`, sin los tecnicismos largos, con
  `speakers = ["roberto", "jason"]` y `text.es`/`text.en`.
- [X] T026 [US3] Llenar en `docs/elevator-pitch/README.md` la sección Recomendación de duración con research R9:
  - mantener 2 min y por qué;
  - por qué no alargar, remitiendo al pitch de 7 min de `docs/rubrica_modulo3.md` §7.2 como versión extendida;
  - cuándo usar 60 s y 10 s;
  - qué bloques se recortan primero (`datos`, `agente`) y qué queda fuera de cada versión.
- [X] T027 [US3] Correr `uv run pml pitch live-render` y revisar `docs/elevator-pitch/versiones-cortas.md`.

---

## Phase 6: User Story 4 - Ensayar con apoyo (P3)

**Goal**: tarjetas, lista previa, plan B y preguntas probables.

**Independent Test**: cada presentador da su parte solo con `tarjetas.md`. El README tiene la lista previa, el plan
B y al menos 5 preguntas con su respuesta y quién responde.

- [X] T028 [P] [US4] Revisar que cada `card` de `docs/elevator-pitch/guion.toml` tenga como máximo 3 ideas y que la
  tarjeta de `demo-fuentes` traiga el dato de profundidad (Recall@10 de 0,371 a 0,686, de
  `docs/evaluacion_modulo2.md`). Volver a generar `docs/elevator-pitch/tarjetas.md`.
- [X] T029 [P] [US4] Llenar en `docs/elevator-pitch/README.md` la sección Antes de presentar:
  - web abierta en la entrada con el video ya saltado;
  - pestaña `/agente?vista=tecnica` lista y perfil «Cliente B2B»;
  - la pregunta probada ese día;
  - `/planificacion` cargada;
  - `/whatsapp` con el QR disponible (`VALERIA_WHATSAPP_NUMBER`);
  - cifras revisadas contra su fuente.
- [X] T030 [P] [US4] Llenar en `docs/elevator-pitch/README.md` la sección Plan B:
  - sin red o sin clave: modo demostración con la pregunta BONSUCRO;
  - el modelo tarda: seguir hablando y volver a la respuesta;
  - sin número de WhatsApp: cerrar en `/agente` con «Habla con Valer-IA aquí»;
  - se pasa de tiempo: recortar `datos` y `agente`.
- [X] T031 [P] [US4] Llenar en `docs/elevator-pitch/README.md` la sección Preguntas probables, con al menos 5
  preguntas, respuesta breve y quién contesta (Jason: datos, búsqueda, despliegue; Roberto: agente, perfiles,
  límites). Reutilizar las de `docs/rubrica_modulo3.md` §4 sin contradecirlas y sin cifras sin fuente.
- [X] T032 [P] [US4] Llenar en `docs/elevator-pitch/README.md` la sección Una sola persona: versión de 60 s, quien
  presenta maneja su propia pantalla y se omiten los pases de voz.

---

## Phase 7: Polish & Cross-Cutting

- [X] T033 [P] Añadir en `README.md`, sección «Video pitch (specs 028 y 029)», un párrafo con el enlace al pitch en
  vivo `docs/elevator-pitch/` (spec 040) y las órdenes `pml pitch live-validate` / `live-render`.
- [X] T034 [P] Llenar en `docs/elevator-pitch/README.md` la sección Uso de IA (constitución IX): el guion se
  redactó con asistencia de Claude Code y la skill `elevator-pitch-techniques`, y lo revisaron y aprobaron los
  integrantes.
- [X] T035 Correr `make check` en el worktree (ruff, pytest, vitest, build) y dejarlo en verde.
- [X] T036 Revisar el guion contra los 14 errores comunes de la skill y la lista de SC-007. Anotar el resultado en
  `docs/elevator-pitch/README.md`, sección Aprobación.
- [X] T037 Dejar la aprobación pendiente para el integrante: `approved_by` y `approved_on` de
  `docs/elevator-pitch/guion.toml` vacíos hasta que Jason o Roberto lo apruebe (FR-015). Los ensayos (SC-001,
  SC-002, SC-006) y la prueba con público (SC-003, SC-004) los registran los presentadores en la tabla de Ensayos.

---

## Dependencies & Execution Order

- **Setup (T001–T002)** → **Foundational (T003–T011)**, que bloquea todo.
- **US1 (T012–T019)** va primero: crea `guion.toml`.
- **US2 (T020–T023)** depende de US1: traduce sus bloques.
- **US3 (T024–T027)** depende de US1 (usa sus `id`). Puede ir en paralelo con US2, porque las secciones `[[short]]`
  no tocan los bloques; validar con `--lang es` hasta que US2 termine.
- **US4 (T028–T032)**: T028 depende de US1 y US2 (tarjetas en los dos idiomas); T029–T032 solo tocan el README y
  pueden ir en paralelo desde que termina US1.
- **Polish (T033–T037)** al final.

## Parallel Example

```text
# Tras US1, en paralelo:
T024 [US3] [[short]] 10s     T025 [US3] [[short]] 60s
T029 [US4] Antes de presentar  T030 [US4] Plan B  T031 [US4] Preguntas  T032 [US4] Una sola persona
T033 README raíz  T034 Uso de IA
```

## Implementation Strategy

- **MVP**: Setup + Foundational + US1. Con eso hay un pitch en español validado que se puede ensayar.
- Después US2 (inglés) y US3 (versiones cortas); por último US4 y Polish.
- No se hace commit ni PR sin la autorización del integrante (constitución §4.3).
