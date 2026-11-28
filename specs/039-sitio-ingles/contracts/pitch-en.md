# Contrato: video pitch en inglés (spec 039)

## Comandos

Todos los comandos del pitch aceptan `--lang es|en` (predeterminado `es`, comportamiento actual):

```powershell
uv run pml pitch validate --lang en --json
uv run pml pitch narrate --lang en
uv run pml pitch align --lang en --json
uv run pml pitch graphics --lang en
uv run pml pitch assemble --lang en --json
uv run pml pitch check video/pitch/borrador/en/pitch-valeria.en.mp4 --lang en --json
uv run pml pitch publish --lang en
```

## Reglas

- `guion.en.toml` tiene los mismos bloques, momentos (`cue`) y unidades de fuente que `guion.toml`; `validate` lo
  comprueba y exige «synthetic data» donde se menciona la planificación.
- La narración usa la voz en inglés del proyecto (Phonon `Harper`); cada bloque debe caber en su escena con el
  reajuste 0,7–1,25. Si no cabe, `assemble` falla con el bloque y lo que sobra; el texto se acorta.
- `assemble --lang en` reutiliza `escenas.json` (planos aprobados y `look` sepia) y los íconos; usa
  `graficos/en/perfil-*.svg`.
- No hay llamadas a Higgsfield. Si hiciera falta regenerar un plano, es el flujo actual de `generate` con su
  `--dry-run` y costo, aprobado por el integrante.
- `publish --lang en` deja `web/public/media/pitch-valeria.en.mp4`, `pitch-valeria.en.vtt`, `pitch-valeria.en.webp`,
  `video/pitch/transcripcion.en.md` y regenera `web/src/data/pitch.ts` con las dos versiones.
- `check` aplica las mismas comprobaciones (≤ 60 s, 1080×1920, audio, ≤ 25 MB, subtítulos, momentos).
