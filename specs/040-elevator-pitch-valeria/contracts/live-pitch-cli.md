# Contrato: `pml pitch live-validate` y `pml pitch live-render`

Subórdenes nuevas del grupo `pml pitch` existente (`src/proyecto_modelos_lenguaje/cli.py`). Sin red ni claves.

## `pml pitch live-validate [--root docs/elevator-pitch] [--repo .] [--lang es|en|all] [--json]`

Lee `guion.toml`, aplica las reglas de [data-model.md](../data-model.md) y compara el hash de los Markdown
generados.

`--lang` (por defecto `all`) limita las reglas por idioma: con `es`, los textos `en` vacíos no son error
(`parity` se omite). Así la historia 1 se valida antes de escribir el inglés.

Salida `--json`:

```json
{
  "ok": true,
  "version": "1.0.0",
  "seconds": {"es": 117.4, "en": 114.9},
  "words": {"es": 228, "en": 241},
  "blocks": [
    {"id": "gancho", "start": {"es": 0.0, "en": 0.0}, "seconds": {"es": 9.6, "en": 9.1},
     "speaker": "roberto", "driver": "jason", "route": "/", "cuttable": false}
  ],
  "short": {"10s": {"es": 9.2, "en": 8.8}, "60s": {"es": 57.0, "en": 55.1}},
  "technical": 3,
  "status": "borrador",
  "errors": [],
  "warnings": []
}
```

- **Código de salida**: 0 si `errors` está vacío; 1 si hay errores; 2 si el TOML no se puede leer.
- **Errores** (cada uno con `block` y `rule`): `duration`, `parity`, `route`, `driver`, `alternation`,
  `buzzword`, `technical_count`, `figure_missing`, `figure_source`, `disclosure`, `opening`, `short_duration`,
  `stale_render`, `question_missing`.
- **Avisos**: bloque de más de 25 s, `emphasis` que no aparece en el texto, guion sin aprobar.

Sin `--json` imprime una tabla por bloque (inicio, duración, quién habla, quién maneja, ruta) y los errores.

## `pml pitch live-render [--root docs/elevator-pitch] [--repo .]`

Valida primero (ignora solo `stale_render`); si hay otros errores, no escribe nada y sale con 1. Si no, escribe
`guion.es.md`, `guion.en.md`, `tarjetas.md` y `versiones-cortas.md` con el encabezado de hash y sale con 0.

Formato de `guion.<lang>.md`: una tabla de resumen (bloque, inicio, quién habla, quién maneja, pantalla) y, por
bloque, la acción en pantalla, el texto con las pausas como `/` y `//`, el énfasis en **negrita**, el tecnicismo,
las cifras con su fuente y si se puede recortar.
