# Data Model: Elevator pitch de Valer-IA (spec 040)

Todo vive en `docs/elevator-pitch/guion.toml`. El formato exacto está en
[contracts/guion-toml.md](contracts/guion-toml.md); aquí van las entidades y sus reglas.

## PitchScript (guion)

| Campo | Tipo | Regla |
|---|---|---|
| `version` | texto semver | Sube cuando cambia el texto hablado |
| `max_seconds` | entero | 120 (FR-001) |
| `min_seconds` | entero | 105 (US1, escenario 1: entre 1:45 y 2:00) |
| `wpm` | tabla `{es, en}` | Palabras por minuto de referencia: `es = 125`, `en = 135` (research R4) |
| `framework` | texto | Marco declarado (FR-007): `"Strategic Narrative + Sparkline"` |
| `hook_type` | texto | Uno de los 6 tipos de la skill (FR-007) |
| `star_moment` | texto | Bloque `id` donde ocurre el momento S.T.A.R. |
| `presenters` | tabla | `jason` y `roberto`, con nombre completo y rol (research R2) |
| `approved_by` / `approved_on` | texto / fecha | Vacíos hasta la aprobación (FR-015) |
| `blocks` | lista de `Block` | Entre 6 y 10, en orden |
| `short` | lista de `ShortVersion` | Al menos `10s` y `60s` (FR-011) |

**Reglas del guion (validación)**:

- duración total por idioma = Σ (palabras / wpm × 60) + Σ pausas + Σ `demo_s`, entre `min_seconds` y
  `max_seconds` (FR-001);
- entre 2 y 4 bloques con `technical` no vacío (FR-006);
- el texto completo en español contiene «proyecto académico», «no es un canal oficial» y, en el bloque que muestra
  `/planificacion`, «datos sintéticos»; en inglés, «academic project», «not an official» y «synthetic data»
  (FR-010);
- ninguna palabra de moda prohibida en ningún idioma (FR-008; lista en research R6);
- el primer bloque no empieza con «Somos», «Nosotros», «Nuestro equipo» ni «We are» (FR-007: no empezar hablando
  del equipo).

## Block (bloque)

| Campo | Tipo | Regla |
|---|---|---|
| `id` | slug | Único |
| `beat` | texto | Función en la historia: `gancho`, `problema`, `promesa`, `demo`, `tecnico`, `planificacion`, `prueba`, `cierre` |
| `speaker` | `jason` \| `roberto` | Quién habla |
| `driver` | `jason` \| `roberto` | Quién maneja la pantalla; DEBE ser distinto de `speaker` (FR-005) |
| `route` | texto | Ruta de la web; DEBE estar en `ROUTES` de `web/src/lib/router.ts` (FR-004) |
| `action` | `{es, en}` | Qué hace quien maneja la pantalla, con las etiquetas exactas de la UI |
| `text` | `{es, en}` | Lo que se dice. Las pausas van marcadas con `/` (corta, 0,5 s) y `//` (larga, 1 s) |
| `emphasis` | lista | Palabras que se acentúan (aparecen en `text.es`) |
| `demo_s` | número | Segundos de demo sin voz (escribir, esperar), ≤ 3 por pausa (SC-002) |
| `technical` | `{es, en}` opcional | El tecnicismo y su explicación simple (FR-006) |
| `figures` | lista de `Figure` | Toda cifra del `text` (FR-009) |
| `cuttable` | booleano | Si se puede recortar al ensayar (FR-013) |
| `card` | `{es, en}` | De 1 a 3 ideas clave para la tarjeta (FR-012) |
| `question` | `{es, en}` opcional | Pregunta exacta que se escribe en la demo (FR-014) |
| `question_mode` | `demo` \| `real` | Con qué modo se probó la pregunta |

**Reglas**:

- el conjunto de bloques y su orden son los mismos en los dos idiomas porque son una sola entrada (US2, escenario
  1); cada bloque DEBE tener `text.es` y `text.en` no vacíos;
- al menos un bloque en `/`, uno en `/agente` con `question` y uno en `/planificacion` (FR-004);
- `speaker` alterna al menos 3 veces en el guion (FR-005, research R2);
- `start` de cada bloque se calcula (no se escribe): suma de las duraciones anteriores.

## Figure (cifra)

| Campo | Tipo | Regla |
|---|---|---|
| `value` | texto | La cifra como se dice en español (`"557"`, `"90,7 %"`) |
| `source` | ruta del repo | Archivo que la contiene; DEBE existir |

**Regla**: los dígitos de `value` (sin separadores) DEBEN aparecer en `source` normalizado del mismo modo
(FR-009, SC-005). Toda secuencia de dígitos en `text.es` o `text.en` DEBE corresponder a una `Figure` del bloque,
salvo años de cuatro cifras de la lista `allowed_years` del guion.

## ShortVersion (versión corta)

| Campo | Tipo | Regla |
|---|---|---|
| `id` | `10s` \| `60s` | |
| `context` | `{es, en}` | Cuándo usarla |
| `speakers` | lista | Quién la dice |
| `keeps` | lista de `id` de bloque | Bloques del guion de 2 min que resume |
| `text` | `{es, en}` | Texto hablado; duración ≤ su límite con el mismo `wpm` |

## Archivos generados

`live-render` produce `guion.es.md`, `guion.en.md`, `tarjetas.md` y `versiones-cortas.md`. Cada uno empieza con un
comentario `<!-- generado por pml pitch live-render desde guion.toml vX.Y.Z (sha256 …) -->`; `live-validate` compara
ese hash con el del TOML y falla si los Markdown están desactualizados.

## Estados

`borrador` (sin `approved_by`) → `ensayado` (README registra 3 ensayos cronometrados por idioma, SC-001) →
`aprobado` (`approved_by` y `approved_on` llenos, FR-015). Cambiar `text` después de aprobar sube `version` y
vacía la aprobación.
