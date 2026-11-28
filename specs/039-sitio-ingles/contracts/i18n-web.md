# Contrato: idioma en la web (spec 039)

## Selector

- `[data-testid=language-switch]`: `role="group"` con `aria-label="Idioma / Language"` y dos botones:
  - «ES» con `lang="es"` y nombre accesible «Español» (la sigla visible va `aria-hidden` y el nombre completo
    como texto oculto, para que el nombre contenga lo visible según axe `label-content-name-mismatch`);
  - «EN» con `lang="en"` y nombre accesible «English»;
  - el activo lleva `aria-pressed="true"`.
- Ubicación: en la barra (`site-nav__end`, antes del botón principal), que se ve en todos los anchos; con el menú móvil abierto sigue visible arriba.
- Al pulsar: cambia el idioma en < 1 s sin recargar; guarda `valeria.lang`; actualiza `?lang=` con
  `history.replaceState`; actualiza `document.documentElement.lang` y `document.title`.

## Navegación

- Los enlaces internos conservan el idioma (el `Link` del router mantiene `?lang=` si está en la URL).

## Cobertura

- Toda cadena visible sale de `useT()`. Excepciones: nombres propios (Valer-IA, Manuelita, WhatsApp), nombres de
  herramientas y títulos de fuentes.
- `en.ts` es `satisfies Messages`; el build falla si falta o sobra una clave.

## Mensaje sugerido de WhatsApp

- La pestaña pide `GET /api/channels/whatsapp?lang=en` y el servidor arma el enlace con «Hi, Valer-IA».

## Video

- La entrada usa `pitch-valeria.en.mp4`, `.en.vtt` y la transcripción en inglés cuando el idioma es `en`.
