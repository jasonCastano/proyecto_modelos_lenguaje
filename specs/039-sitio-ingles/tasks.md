# Tasks: Valer-IA en inglés con selector de idioma

**Input**: Design documents from `/specs/039-sitio-ingles/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ (i18n-web, api-language, pitch-en),
copy-en.md, quickstart.md

**Tests**: incluidas. La spec las pide en SC-003 y SC-006 (cobertura de traducciones, selector, persistencia) y la
constitución exige `make check` en verde antes de cada commit.

**Organization**: por historia. Entregas: **fase A** (US1 + US2, web), **fase B** (US3, servidor), **fase C** (US4,
video). Cada fase deja la web funcionando.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: paralelizable (archivos distintos, sin dependencias pendientes)
- **[Story]**: US1 a US4 de spec.md

## Path Conventions

- Web: `web/src/`; pruebas en `web/src/test/`
- Backend: `src/proyecto_modelos_lenguaje/`; pruebas en `tests/unit/`, `tests/api/`, `tests/e2e/`
- Pitch: `video/pitch/`

---

## Phase 1: Setup (Shared Infrastructure)

> **Ajustes al implementar (2026-11-28)**: los diccionarios quedaron **uno por área** en
> `web/src/i18n/messages/{shell,home,agent,planning,evidence,whatsapp}.ts` (cada uno con su español y su inglés
> tipado igual) en vez de `es.ts`/`en.ts` únicos, para migrar las áreas en paralelo sin conflictos; y el idioma
> vive en un almacén del módulo (como el enrutador), así que no hace falta `LanguageProvider` en `main.tsx`
> (T008): los componentes usan `useT()` y el código fuera de React `messagesFor()`.

- [X] T001 Crear `web/src/i18n/es.ts` con el objeto `es` vacío por áreas (`common`, `nav`, `footer`, `home`, `agent`,
  `planning`, `evidence`, `whatsapp`, `pitch`, `errors`) y exportar `type Messages = typeof es`
- [X] T002 [P] Crear `web/src/i18n/en.ts` con `export const en = { ... } satisfies Messages` (mismas claves que `es`)
- [X] T003 [P] Crear `src/proyecto_modelos_lenguaje/i18n.py` con `Language = Literal["es", "en"]`,
  `resolve_language(value) -> Language` (valor desconocido o vacío → `"es"`) y `text(key, lang, **values)` que lee
  `config/i18n/server.en.toml` (si falta la clave, devuelve el español recibido y registra la clave faltante)
- [X] T004 [P] Crear `config/i18n/server.en.toml` vacío con un comentario de formato (`clave = "texto"`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**⚠️ CRITICAL**: ninguna historia empieza antes de terminar esta fase.

- [X] T005 [P] Escribir pruebas (deben fallar primero) en `web/src/test/i18n.test.tsx`:
  - resolución del idioma, en este orden: `?lang=` → `localStorage["valeria.lang"]` → `navigator.languages[0]`
    empieza por `en` → `"es"`; un valor desconocido se ignora;
  - `setLanguage` guarda `valeria.lang`, actualiza `?lang=` con `history.replaceState` y
    `document.documentElement.lang`, sin recargar;
  - `useT()` devuelve el texto del idioma activo; las funciones con parámetros funcionan en los dos idiomas;
  - `formatNumber`/`formatDate` usan `es-CO` y `en-US` (1.234,5 / 1,234.5).
- [X] T006 Crear `web/src/i18n/index.tsx`: `LanguageProvider` (contexto), `useLanguage()` (`language`,
  `setLanguage`), `useT()` (devuelve el diccionario activo), `resolveInitialLanguage()` según `research.md` R2, y el
  efecto que actualiza `<html lang>` y `?lang=`
- [X] T007 [P] Crear `web/src/i18n/format.ts` con `formatNumber(value, lang, options?)` y `formatDate(value, lang)`
  sobre `Intl.NumberFormat` y `Intl.DateTimeFormat` (`es-CO`, `en-US`)
- [X] T008 Envolver la app en `LanguageProvider` en `web/src/main.tsx`
- [X] T009 Hacer que el `Link` y `navigate` de `web/src/lib/router.ts` conserven `?lang=` si está en la URL, con una
  prueba en `web/src/test/router.test.ts` (o la prueba de navegación existente)
- [X] T010 [P] Escribir pruebas (deben fallar primero) en `tests/unit/test_i18n.py`: `resolve_language` y `text`
  (clave presente, clave faltante con registro, valores interpolados)

**Checkpoint**: el idioma se resuelve, se guarda y se aplica; los diccionarios compilan vacíos.

---

## Phase 3: User Story 1 - Cambiar toda la web a inglés (Priority: P1) 🎯 MVP

**Goal**: selector «ES | EN» y las cinco áreas en inglés americano.

**Independent Test**: pulsar «EN» en la entrada y recorrer las cinco áreas sin encontrar texto de interfaz en español.

### Tests for User Story 1

- [X] T011 [P] [US1] Escribir `web/src/test/LanguageSwitch.test.tsx` según `contracts/i18n-web.md`:
  `[data-testid=language-switch]` con `role="group"`, `aria-label="Idioma / Language"`, botones «ES» (`lang="es"`,
  `aria-label="Español"`) y «EN» (`lang="en"`, `aria-label="English"`), `aria-pressed` en el activo; un clic cambia
  la navegación a «Home, Agent, Planning, Evidence, WhatsApp» sin recargar
- [X] T012 [P] [US1] Escribir `tests/e2e/test_english.py`: con `?lang=en`, recorrer `/`, `/agente`, `/planificacion`,
  `/evidencia` y `/whatsapp` y verificar que el texto visible no contiene palabras de una lista de control en español
  (por ejemplo «Habla», «Fuentes», «Planificación», «perfil», «datos sintéticos», «Saltar»), con las excepciones de
  nombres propios y títulos de fuentes; sin desplazamiento horizontal en 360, 768, 1024, 1440 y 1920; axe sin
  violaciones serias

### Implementation for User Story 1

- [X] T013 [US1] Crear `web/src/components/shell/LanguageSwitch.tsx` y ubicarlo en la barra (`site-nav__end`, antes
  del botón principal) y en el menú móvil de `web/src/components/shell/AppShell.tsx`; estilos con los tokens en
  `web/src/styles/site.css`, verificando que la barra cabe desde 1280 px y en el menú
- [X] T014 [US1] Migrar el marco a `useT()` en `web/src/components/shell/AppShell.tsx` (áreas, aviso de demostración,
  barra del perfil, pie, declaración, créditos de fotos) y los títulos del documento en `web/src/App.tsx`
- [X] T015 [P] [US1] Migrar la entrada a `useT()`: `web/src/components/home/` (`Hero`, `AppFrame`, `ProfilesBento`,
  `Businesses`, `Statement`, `PlanningBand`, `Guarantees`, `EvidenceTools`, `Faq`, `PitchVideo`) y
  `web/src/data/products.ts`, `web/src/data/photos.ts` (textos alternativos), con la voz y el glosario de
  `copy-en.md`
- [X] T016 [P] [US1] Migrar el Agente a `useT()`: `web/src/pages/Agent.tsx`, `web/src/components/agent/`
  (`MemoryPanel`, `ProfileNotice`, `ProfilePicker`, `SourcesPanel`), `web/src/components/` (`ChatView`, `AnswerPanel`,
  `ApprovalCard`, `QuickReplies`, `SourceList`, `MicButton`, `VoiceControls`, `WelcomeMessage`, `DemoBanner`,
  `AgentAvatar`, `ContactRecordPanel`) y `web/src/data/profileSuggestions.ts`
- [X] T017 [P] [US1] Migrar la Planificación a `useT()`: `web/src/pages/Planning.tsx` y `web/src/components/planning/`
  (`CaneFlow`, `CommitmentLedger`, `ComparisonView`, `PlanSummary`, `PlantStatePanel`, `ProposalDialog`,
  `ScenarioForm`), con números por `format.ts` y el aviso «synthetic data»; `web/src/lib/planningFormat.ts` usa el
  idioma activo
- [X] T018 [P] [US1] Migrar la Evidencia a `useT()`: `web/src/pages/Evidence.tsx`, `web/src/components/evidence/`
  (`EvaluationsTable`, `ServiceStatusBar`, `ToolCatalogTable`, `TraceViewer`) y la consola de los Módulos 1 y 2
  (`RagConsole`, `TaskTabs`, `FaqResults`, `RetrievedFragments`, `LimitsNote`, `web/src/hooks/useRag.ts`)
- [X] T019 [P] [US1] Migrar la pestaña WhatsApp a `useT()` en `web/src/pages/WhatsApp.tsx`
- [X] T020 [US1] Migrar los mensajes de error y estados del cliente a `useT()` o a claves de error: `web/src/lib/api.ts`,
  `web/src/lib/chat.ts`, `web/src/lib/voice.ts`, `web/src/lib/dictation.ts`, `web/src/lib/useDictation.ts`,
  `web/src/lib/useVoice.ts`, `web/src/lib/format.ts` (las funciones que devuelven texto reciben el idioma o una
  función `t`)
- [X] T021 [US1] Escribir el inglés de todas las claves en `web/src/i18n/en.ts` siguiendo `copy-en.md` (inglés
  americano, voz plana y concreta, sin traducir nombres propios, herramientas ni títulos de fuentes)
- [X] T022 [US1] Actualizar las pruebas existentes de Vitest que buscan textos en español para que sigan pasando en
  español (idioma predeterminado) y agregar, en las más importantes (`HomePage`, `App`, `WhatsAppPage`,
  `PlanningPage`, `EvidencePage`), un caso en inglés

**Checkpoint**: la web completa cambia de idioma con un clic; `npm run build` falla si falta una clave.

---

## Phase 4: User Story 2 - Recordar el idioma elegido (Priority: P2)

**Goal**: el idioma se recuerda, se comparte en el enlace y respeta el navegador en la primera visita.

**Independent Test**: elegir inglés, recargar y abrir un enlace directo a `/whatsapp` en otra pestaña: sigue en inglés.

- [X] T023 [P] [US2] Ampliar `tests/e2e/test_english.py`: elegir «EN», recargar, navegar con los enlaces internos y
  abrir `/whatsapp` en una página nueva del mismo contexto → inglés; abrir `/?lang=es` → español y se recuerda; un
  contexto nuevo con `locale="en-US"` abre en inglés y con `locale="es-CO"` en español
- [X] T024 [US2] Ajustar lo que haga falta en `web/src/i18n/index.tsx` para que pasen T023 y T005 (enlace
  compartible, primera visita y persistencia)

**Checkpoint**: US1 y US2 completas = **fase A** lista para revisión.

---

## Phase 5: User Story 3 - Conversar con Valer-IA en inglés (Priority: P2)

**Goal**: bienvenida, respuestas, mensajes del sistema y textos fijos del servidor en inglés (Q1 = A).

**Independent Test**: con la web en inglés, abrir el Agente, ver la bienvenida en inglés, preguntar «¿Qué produce
Manuelita?» y recibir la respuesta en inglés con sus fuentes.

### Tests for User Story 3

- [X] T025 [P] [US3] Escribir `tests/api/test_language.py` según `contracts/api-language.md` (modo demo, sin red):
  - sin idioma, cada ruta responde igual que hoy;
  - `POST /api/chat` con `language: "en"` responde en inglés aunque la pregunta sea en español, con las mismas citas;
  - `GET /api/welcome?lang=en` en inglés con las mismas citas;
  - `GET /api/channels/whatsapp?lang=en` con `message = "Hi, Valer-IA"` y el texto en los enlaces;
  - `GET /api/v1/evidence/services?lang=en` y una ruta de planificación con textos en inglés y los mismos
    identificadores;
  - un error de la API con `lang=en` tiene `message` en inglés y el mismo `code`;
  - `lang=fr` se trata como ausente.

### Implementation for User Story 3

- [X] T026 [US3] Agregar `language: Literal["es", "en"] | None = None` a los modelos de petición del chat, de
  `resume`, de `ask`, `summary` y `faq` en `src/proyecto_modelos_lenguaje/api_models.py`, y pasarlo en
  `src/proyecto_modelos_lenguaje/api.py` al `language` del turno del servicio del agente (spec 029) y a las tareas
- [X] T027 [US3] Agregar las secciones `text_en` y `assistant_en` (mismas citas) a `prompts/welcome.md`, leerlas en
  `src/proyecto_modelos_lenguaje/agent/welcome.py` y aceptar `?lang=` en `GET /api/welcome`; registrar el cambio en
  `docs/prompt_log.md`
- [X] T028 [US3] Completar las variantes `_en` que falten en `prompts/conduct.md` para los textos fijos que el agente
  usa en la web (aprobaciones, límites, fallback, avisos) y registrar en `docs/prompt_log.md`
- [X] T029 [P] [US3] Aceptar `?lang=` en `GET /api/showcase` y en las rutas de `src/proyecto_modelos_lenguaje/api_evidence.py`,
  traduciendo con `i18n.text()` los nombres visibles y descripciones (no los identificadores), con las claves en
  `config/i18n/server.en.toml`
- [X] T030 [P] [US3] Aceptar `?lang=`/`language` en `src/proyecto_modelos_lenguaje/api_planning.py` para las
  explicaciones del plan, los límites y los avisos («synthetic data»), con las claves en `config/i18n/server.en.toml`
- [X] T031 [P] [US3] Mensajes de error en inglés con `i18n.text()` en `src/proyecto_modelos_lenguaje/api_errors.py` y el
  sobre de error de `api.py`, sin cambiar los `code`
- [X] T032 [P] [US3] Mensaje sugerido por idioma en `src/proyecto_modelos_lenguaje/channels/whatsapp_link.py`
  (`MESSAGES = {"es": "Hola, Valer-IA", "en": "Hi, Valer-IA"}`) y `?lang=` en `GET /api/channels/whatsapp`, con sus
  pruebas en `tests/unit/test_whatsapp_link.py`
- [X] T033 [US3] Enviar el idioma activo desde la web en `web/src/lib/api.ts`, `web/src/lib/chat.ts`,
  `web/src/lib/planning.ts` y las llamadas de evidencia (`language` en los cuerpos y `?lang=` en las consultas)

**Checkpoint**: **fase B** lista: conversación y textos del servidor en inglés.

> **Notas de la fase B (2026-11-28)**:
> - El idioma pedido manda sobre el detectado en el chat (`graph.py`, señales del turno) y las respuestas fijas
>   usan `say()` con variantes `_en` de `prompts/conduct.md`. Como WhatsApp ya marca `turn_language` por turno
>   (spec 029), un mensaje en inglés por WhatsApp ahora recibe saludo, despedida e identidad en inglés.
> - La web envía `?lang=en` en todas las llamadas y `language: "en"` en los cuerpos que lo aceptan; en español
>   no envía nada (el servidor responde como antes, incluida la detección del idioma del mensaje).
> - Las claves de `config/i18n/server.en.toml` van entre comillas (`"evidence.x" = "..."`): sin comillas TOML
>   crea tablas anidadas.
> - Quedan en español a propósito: `plan_card` (lo lee el modelo), los valores de `action` de los errores (la
>   web los usa como códigos) y los mensajes que llevan las excepciones de módulos fuera de la API.

---

## Phase 6: User Story 4 - El video pitch en inglés (Priority: P3)

**Goal**: versión con narración y subtítulos en inglés que reutiliza las escenas (Q2 = A).

**Independent Test**: con la web en inglés, el video de la entrada se oye y se lee en inglés, con la transcripción en
inglés.

### Tests for User Story 4

- [X] T034 [P] [US4] Escribir `tests/unit/test_pitch_en.py`: `load_script(lang="en")` lee `guion.en.toml`; `validate
  --lang en` exige los mismos bloques, momentos y unidades de fuente que el español y «synthetic data» en el bloque de
  planificación; las rutas por idioma de `data-model.md` (narración, sincronía, gráficos, borrador y publicados);
  `assemble --lang en` usa `graficos/en/` y el mismo `escenas.json` con su `look`

### Implementation for User Story 4

- [X] T035 [US4] Agregar el parámetro de idioma a `src/proyecto_modelos_lenguaje/pitch.py` y a la CLI (`--lang es|en`,
  predeterminado `es`) en `validate`, `narrate`, `align`, `graphics`, `assemble`, `check`, `publish` y `webdata`,
  con las rutas por idioma de `data-model.md`; `narrate --lang en` usa la voz en inglés del proyecto y `align --lang
  en` faster-whisper en inglés
- [X] T036 [US4] Escribir `video/pitch/guion.en.toml` en inglés americano con los mismos bloques, momentos y
  unidades de fuente de `video/pitch/guion.toml`, siguiendo `copy-en.md`
- [X] T037 [P] [US4] Crear las tarjetas de perfil en inglés en `video/pitch/graficos/en/perfil-*.svg` (mismo diseño,
  textos Visitor, Customer, Supplier, Employee, Plant team)
- [X] T038 [US4] Generar y montar el borrador: `pml pitch validate|narrate|align|graphics|assemble|check --lang en`;
  si un bloque no cabe en su escena, acortar el texto en `guion.en.toml`; si aun así no cabe, detenerse y mostrar al
  integrante el plano y su costo antes de cualquier `generate`
- [X] T039 [US4] Tras la aprobación del integrante, `pml pitch publish --lang en` (deja
  `web/public/media/pitch-valeria.en.{mp4,vtt,webp}`, `video/pitch/transcripcion.en.md` y regenera
  `web/src/data/pitch.ts` con las dos versiones) y hacer que `web/src/components/home/PitchVideo.tsx` use la versión
  del idioma activo, con su prueba en `web/src/test/PitchVideo.test.tsx`

**Checkpoint**: **fase C** lista: video en inglés publicado.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T040 [P] Escribir `docs/decisions/0041-sitio-bilingue.md` con las decisiones R1 a R8 (autor Roberto José
  Guerrero; requiere la aprobación de ambos integrantes)
- [X] T041 Enmendar `CONSTITUTION.md` a **2.12.0** (MINOR: interfaz bilingüe español e inglés americano, idioma
  opcional en la API, pitch en dos idiomas), con la versión en las dos líneas y la fila del historial; actualizar la
  convención de `CLAUDE.md` a «UI en español e inglés; comentarios y commits en español»
- [X] T042 [P] Actualizar `README.md` (selector de idioma, video en inglés, `--lang` del pitch)
- [ ] T043 Correr copy-lint de la skill `design-taste-frontend` sobre las páginas renderizadas en los dos idiomas y
  tomar capturas a 1440, 1024, 768 y 390 px; corregir desbordes o textos que no quepan en `web/src/styles/`
- [X] T044 Correr `make check` y `make e2e` con `LANGSMITH_TRACING=false` y el recorrido de `quickstart.md`; anotar los
  resultados en `specs/039-sitio-ingles/quickstart.md`
- [ ] T045 Preparar el mensaje del commit y la descripción del PR (aviso de la enmienda 2.12.0, el ADR 0041 y el costo
  del video). El commit, el push y el PR solo se hacen con autorización explícita del integrante, como Robertto48 y
  sin coautor

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (1)** → **Foundational (2)** → historias.
- **US1 (3)** depende de la fase 2. **US2 (4)** depende de US1 (necesita la web traducida para probarla).
- **US3 (5)** depende de la fase 2 (backend) y de T020 (mensajes del cliente); puede avanzar en paralelo con US1 en el
  backend (T025–T032).
- **US4 (6)** es independiente de US1–US3 en el pipeline (T034–T038); T039 toca `PitchVideo.tsx` y conviene después
  de T015.
- **Polish (7)** al final; T045 lo último.

### Parallel Opportunities

- T002, T003, T004; T005, T007, T010.
- En US1, por área: T015, T016, T017, T018, T019 (archivos distintos).
- En US3: T029, T030, T031, T032.
- US4 (T034–T038) en paralelo con US1 o US3.

---

## Parallel Example: User Story 1

```text
T015 Entrada (web/src/components/home/)
T016 Agente (web/src/pages/Agent.tsx, web/src/components/agent/)
T017 Planificación (web/src/pages/Planning.tsx, web/src/components/planning/)
T018 Evidencia (web/src/pages/Evidence.tsx, web/src/components/evidence/)
T019 WhatsApp (web/src/pages/WhatsApp.tsx)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Fases 1 y 2.
2. US1: selector y las cinco áreas en inglés.
3. **Parar y validar**: recorrido en inglés sin textos en español.

### Incremental Delivery

1. **Fase A** (US1 + US2): la web bilingüe; revisión del integrante del texto en inglés.
2. **Fase B** (US3): el servidor y el agente en inglés.
3. **Fase C** (US4): el video en inglés, con aprobación del borrador.
4. Polish: ADR, constitución, README, diseño y verificación completa.

## Notes

- El inglés lo revisa el integrante (`copy-en.md`) antes de publicar.
- Nada se traduce con servicios externos.
- El video no gasta en Higgsfield sin la aprobación del integrante con el costo a la vista.
- Marcar cada tarea con `[X]` al terminarla.
