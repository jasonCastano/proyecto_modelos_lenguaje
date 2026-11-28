# Implementation Plan: Valer-IA en inglés con selector de idioma

**Branch**: `039-sitio-ingles` | **Date**: 2026-11-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/039-sitio-ingles/spec.md`

## Summary

La web pasa a ser bilingüe (español predeterminado e inglés americano) con un selector en la barra. En la web, un
módulo propio de idioma (sin dependencias nuevas) guarda los textos en dos diccionarios tipados: el inglés debe tener
exactamente las mismas claves que el español, así que una traducción faltante no compila (FR-012, SC-003). El idioma
se elige así: `?lang=` en el enlace, luego lo guardado en el navegador, luego el idioma del navegador; se aplica sin
recargar y se declara en `<html lang>`. El backend recibe el idioma (`language` en el chat y `?lang=` en las demás
rutas) y responde en inglés con lo que ya existe del canal (spec 029: `language` del turno y `localized()`), una
bienvenida en inglés en `prompts/welcome.md` y un catálogo de textos fijos del servidor en inglés para Evidencia y
Planificación. El video pitch gana una segunda versión: guion en inglés, narración Phonon en inglés, sincronía,
tarjetas de perfil en inglés y el mismo montaje (con el sepia de 1864), reutilizando las escenas de Kling sin costo.

Por tamaño, se entrega por fases dentro de la misma spec: **(1)** selector e interfaz de la web, **(2)** contenido
del servidor, **(3)** video en inglés. Cada fase deja la web funcionando.

## Technical Context

**Language/Version**: TypeScript 5.9 + React 19 (web); Python 3.14 (backend y pipeline del pitch)

**Primary Dependencies**: ninguna nueva. Web: `Intl.NumberFormat`/`Intl.DateTimeFormat` para formatos. Backend:
FastAPI, el agente LangGraph existente (`language` por turno), Phonon (voz en inglés, spec 016), faster-whisper
(sincronía en inglés), ffmpeg (montaje)

**Storage**: preferencia de idioma en `localStorage` (`valeria.lang`) del navegador; nada en el servidor

**Testing**: Vitest (diccionarios completos, selector, persistencia, `<html lang>`, formatos), pytest (idioma en las
rutas, bienvenida y textos en inglés, pitch en inglés), Playwright e2e (recorrido en inglés sin textos en español,
responsive y axe en los dos idiomas), copy-lint y capturas de la skill

**Target Platform**: navegadores de escritorio y móviles (360 a 1920 px)

**Project Type**: aplicación web (backend FastAPI + SPA React) y pipeline de video local

**Performance Goals**: cambio de idioma visible en < 1 s sin recargar (SC-002); los diccionarios no suman más de
~40 KB al paquete

**Constraints**: sin traducción automática ni servicios externos; nombres propios, herramientas y títulos de fuentes
sin traducir; los commits, el código y la documentación siguen en español (solo la interfaz es bilingüe); el video en
inglés no gasta en Higgsfield salvo aprobación del integrante (FR-011a)

**Scale/Scope**: ~69 archivos de la web con texto, ~6 rutas del backend con textos fijos, 1 guion nuevo del pitch

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Regla | Cómo se cumple | Estado |
|---|---|---|
| «UI, comentarios y commits en español» (CLAUDE.md, convenciones) | La interfaz pasa a ser bilingüe; comentarios, identificadores, commits y documentación siguen como hoy | ⚠️ requiere enmienda |
| Toda respuesta factual cita fuente o declara fallo | Las respuestas en inglés conservan las citas `[U#]` y los títulos originales de las fuentes | ✅ |
| Prompts versionados y registrados (`docs/prompt_log.md`) | La bienvenida en inglés y cualquier instrucción de idioma se agregan a `prompts/` y se registran | ✅ |
| §3.7 identidad (spec 031): colores, Archivo, sin marca de Manuelita | Mismo sistema; el selector usa los tokens existentes | ✅ |
| §3.7 accesibilidad: AA, sin desplazamiento horizontal, foco, movimiento reducido | Se prueban los dos idiomas en los mismos anchos | ✅ |
| Datos sintéticos declarados en la planificación | «Synthetic data» en inglés, también en el guion del video | ✅ |
| Pitch (spec 028/029): guion validado con cifras del oro, sin texto en las escenas | `pml pitch validate` aplica las mismas reglas al guion en inglés | ✅ |
| Gasto en Higgsfield solo con aprobación | El video en inglés reutiliza las escenas; regenerar un plano pide confirmación con el costo | ✅ |
| Cambio de proceso o tecnología → `CONSTITUTION.md` en el mismo commit | Enmienda **MINOR 2.12.0** (interfaz bilingüe, idioma en la API, pitch en dos idiomas), ADR 0041 y la línea de CLAUDE.md | ⚠️ pendiente de aprobación |
| Autoría (§4.3) | Commit, push y PR solo con autorización explícita, como Robertto48 | ✅ |

Sin violaciones injustificadas: la enmienda es un requisito del proceso.

**Re-check post-diseño**: el diseño no agrega dependencias ni servicios externos; los contratos mantienen las rutas
actuales y solo suman un parámetro de idioma opcional (sin él, todo sigue en español). Se mantiene ✅.

## Project Structure

### Documentation (this feature)

```text
specs/039-sitio-ingles/
├── spec.md
├── plan.md               # este archivo
├── research.md           # Phase 0
├── data-model.md         # Phase 1
├── quickstart.md         # Phase 1
├── copy-en.md            # Phase 1: voz en inglés y glosario (lo revisa el integrante)
├── contracts/
│   ├── i18n-web.md       # selector, resolución del idioma, diccionarios
│   ├── api-language.md   # parámetro de idioma en el backend
│   └── pitch-en.md       # video en inglés
├── checklists/requirements.md
└── tasks.md              # /speckit-tasks
```

### Source Code (repository root)

```text
web/src/
├── i18n/
│   ├── index.tsx          # LanguageProvider, useT(), useLanguage(), resolución del idioma
│   ├── es.ts              # diccionario base (tipo Messages)
│   ├── en.ts              # inglés americano: `satisfies Messages` (misma forma)
│   └── format.ts          # números y fechas con Intl
├── components/shell/LanguageSwitch.tsx   # selector Español / English
├── components/**, pages/**, data/**      # los textos pasan a useT() y a los diccionarios
├── lib/api.ts             # envía el idioma (language en el chat, ?lang= en las demás rutas)
├── data/pitch.ts          # video y transcripción por idioma (generado)
└── test/i18n*.test.tsx    # cobertura, selector, persistencia, html lang

src/proyecto_modelos_lenguaje/
├── i18n.py                # Language, resolve_language(), catálogo de textos fijos del servidor
├── api.py / api_models.py # language en ChatRequest; ?lang= en welcome, showcase, faq, whatsapp
├── api_evidence.py / api_planning.py      # textos fijos por idioma
├── agent/welcome.py       # secciones en inglés de prompts/welcome.md
├── channels/whatsapp_link.py              # mensaje sugerido por idioma
└── pitch.py               # --lang en validate/narrate/align/graphics/assemble/publish/webdata

config/i18n/server.en.toml # textos fijos del servidor en inglés
prompts/welcome.md         # + text_en, assistant_en
video/pitch/guion.en.toml  # guion en inglés (mismos bloques y momentos)
video/pitch/graficos/en/   # tarjetas de perfil en inglés
web/public/media/pitch-valeria.en.{mp4,vtt,webp}

tests/unit/test_i18n.py, tests/api/test_language.py, tests/unit/test_pitch_en.py, tests/e2e/test_english.py
CONSTITUTION.md (2.12.0), CLAUDE.md, docs/decisions/0041-sitio-bilingue.md, docs/prompt_log.md, README.md
```

**Structure Decision**: se mantiene la estructura. El idioma es transversal: un módulo `i18n` en la web y otro en el
backend, y el pipeline del pitch recibe el idioma como parámetro en vez de duplicarse.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Módulo de idioma propio en vez de una biblioteca (react-i18next, FormatJS) | Dos idiomas fijos, sin plurales complejos; los tipos de TypeScript dan la verificación de completitud gratis | Una biblioteca suma peso y dependencia para lo que resuelven ~80 líneas con tipos |
| Pipeline del pitch con parámetro de idioma | Reutiliza escenas, montaje y sepia sin copiar código | Un segundo pipeline duplicaría el montaje y se desincronizaría |
