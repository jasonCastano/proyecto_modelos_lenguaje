# Data Model: Valer-IA en inglés (spec 039)

## Language

| Valor | Uso |
|---|---|
| `"es"` | Predeterminado; `<html lang="es">`; formatos `es-CO` |
| `"en"` | Inglés americano; `<html lang="en">`; formatos `en-US` |

Resolución (web): `?lang=` → `localStorage["valeria.lang"]` → `navigator.languages[0]` empieza por `en` → `"es"`.
Un valor desconocido se ignora y se pasa al siguiente.

## Messages (web)

- `es.ts` exporta `es` y el tipo `Messages = typeof es` (objeto anidado por área: `nav`, `footer`, `home`, `agent`,
  `planning`, `evidence`, `whatsapp`, `pitch`, `errors`, `formats`).
- `en.ts` exporta `en` con `satisfies Messages`: las mismas claves y los mismos tipos (texto o función con los mismos
  parámetros).
- Regla: ningún texto de interfaz visible queda fuera de los diccionarios (prueba de recorrido en e2e, SC-001).

## Catálogo del servidor

- `config/i18n/server.en.toml`: `clave = "texto en inglés"`. El español sigue en el código (comportamiento actual).
- `i18n.text(key, lang, **values)`: con `lang="en"` y la clave presente devuelve el inglés; si falta, el español y
  una prueba lo detecta.

## PitchLanguage (pipeline del video)

| Elemento | Español (actual) | Inglés |
|---|---|---|
| Guion | `video/pitch/guion.toml` | `video/pitch/guion.en.toml` |
| Narración | `video/pitch/narracion/` | `video/pitch/narracion/en/` |
| Sincronía | `video/pitch/sincronia.json` | `video/pitch/sincronia.en.json` |
| Gráficos de perfil | `video/pitch/graficos/perfil-*.svg` | `video/pitch/graficos/en/perfil-*.svg` |
| Escenas | `video/pitch/escenas.json` | el mismo |
| Publicado | `web/public/media/pitch-valeria.{mp4,es.vtt,webp}` | `web/public/media/pitch-valeria.en.{mp4,vtt,webp}` |
