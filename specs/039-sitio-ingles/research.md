# Research: Valer-IA en inglés (spec 039)

Fecha: 2026-11-28. Sin aclaraciones abiertas: Q1 = A y Q2 = A se resolvieron con el integrante.

## R1. Biblioteca de idioma en la web

- **Decision**: módulo propio `web/src/i18n/` con un `LanguageProvider` (contexto de React), `useT()` y dos
  diccionarios. `es.ts` define el tipo `Messages`; `en.ts` se declara `satisfies Messages`, así que una clave que
  falte o sobre rompe el build (FR-012, SC-003). Textos con variables como funciones (`(n) => \`${n} sources\``).
- **Rationale**: dos idiomas fijos y textos simples; sin dependencias nuevas; la verificación de completitud la da el
  compilador.
- **Alternatives considered**: react-i18next o FormatJS (peso y configuración para un caso de dos idiomas);
  archivos JSON (sin verificación de tipos ni funciones).

## R2. Cómo se resuelve el idioma

- **Decision**, en este orden:
  1. `?lang=en` o `?lang=es` en la URL (enlace compartible, FR-004); se guarda y se mantiene al navegar;
  2. `localStorage` `valeria.lang` (vuelve otro día);
  3. `navigator.languages`: inglés si el primero empieza por `en`; si no, español (FR-005).
  Al cambiar: se guarda, se actualiza `?lang=` con `replaceState` y `<html lang>` (FR-006), sin recargar (SC-002).
- **Rationale**: cubre las tres historias sin rutas nuevas (`/en/...`), que obligarían a tocar el enrutador y el
  servidor.
- **Alternatives considered**: prefijo `/en/` en las rutas (más cambios en router y backend); cookie (innecesaria,
  el servidor no renderiza).

## R3. Selector

- **Decision**: grupo de dos botones «ES | EN» con `aria-pressed`, etiqueta accesible «Idioma / Language», en
  `site-nav__end` antes del botón principal y dentro del menú móvil. Cada opción con `lang` propio («Español»,
  «English») para lectores de pantalla.
- **Rationale**: un clic, visible, sin menú desplegable; cabe en la barra (verificado a 1280 px con cinco áreas).
- **Alternatives considered**: banderas (asocian idioma con país); un `<select>` (dos clics).

## R4. Formatos

- **Decision**: `format.ts` con `Intl.NumberFormat("es-CO" | "en-US")` y `Intl.DateTimeFormat`; las cifras que hoy se
  formatean a mano pasan por ahí.

## R5. Contenido del servidor en inglés (Q1 = A)

- **Decision**:
  - **Chat**: `ChatRequest.language: "es" | "en" | None`, que se pasa al `language` del turno que ya existe
    (spec 029). Con `en`, el agente responde en inglés y los textos fijos salen de `localized()` (variantes `_en` en
    `prompts/conduct.md`), aunque la pregunta llegue en español.
  - **Bienvenida**: secciones `text_en` y `assistant_en` en `prompts/welcome.md`, con las mismas citas; `GET
    /api/welcome?lang=en`.
  - **Textos fijos de Evidencia, Planificación, vitrina y errores**: catálogo `config/i18n/server.en.toml` (clave →
    texto) y `i18n.text(key, lang)` en el backend; las rutas aceptan `?lang=`. Sin `lang`, todo igual que hoy.
  - **FAQ y resumen** (Módulos 1 y 2): se generan en el idioma pedido con la instrucción de idioma del prompt.
- **Rationale**: reutiliza el mecanismo de idioma del canal ya probado; el parámetro es opcional y no rompe a los
  clientes actuales (WhatsApp, pruebas, CLI).
- **Alternatives considered**: traducir en la web lo que llega del servidor (duplicaría textos y no cubre las
  respuestas del agente); `Accept-Language` (menos explícito y más difícil de probar).

## R6. Video pitch en inglés (Q2 = A)

- **Decision**: el pipeline del pitch recibe `--lang en`:
  - `video/pitch/guion.en.toml` con los mismos bloques, momentos y fuentes que el español;
  - narración Phonon en inglés (voz `Harper`, ya verificada), `narracion/en/`, `sincronia.en.json` con faster-whisper
    en inglés;
  - tarjetas de perfil en inglés (`graficos/en/`), íconos compartidos;
  - el mismo `escenas.json` (planos aprobados, `look` sepia), sin regenerar;
  - salida `web/public/media/pitch-valeria.en.mp4`, `.en.vtt` y `.en.webp`, y `pitch.ts` con las dos versiones.
  - Si un bloque no cabe en su escena con el reajuste 0,7–1,25, primero se acorta el texto; si no alcanza, el comando
    lo informa con el costo del plano y no gasta sin `--yes` del integrante.
- **Rationale**: las escenas de Kling no tienen audio ni texto; todo lo demás es local y sin costo.

## R7. Voz y glosario en inglés

- **Decision**: `copy-en.md` con la voz (la misma de la spec 031: plana, concreta, sin superlativos), un glosario de
  términos fijos (Valer-IA, Manuelita, «synthetic data», nombres de perfiles: Visitor, Customer, Supplier, Employee,
  Plant team) y la regla de no traducir títulos de fuentes ni herramientas. copy-lint de la skill sobre las dos
  versiones.

## R8. Constitución y ADR

- **Decision**: enmienda **MINOR 2.12.0** (interfaz bilingüe; idioma opcional en la API; pitch en dos idiomas) y ADR
  0041; se actualiza la convención de CLAUDE.md («UI en español e inglés; comentarios y commits en español»).
  Requiere la aprobación de ambos integrantes.
