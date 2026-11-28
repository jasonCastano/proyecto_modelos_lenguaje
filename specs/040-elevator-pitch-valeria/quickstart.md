# Quickstart: validar el pitch en vivo (spec 040)

## A. Validar y generar (sin red)

```bash
uv run pml pitch live-validate                 # tabla por bloque y errores
uv run pml pitch live-validate --json          # ok: true; seconds.es y seconds.en entre 105 y 120
uv run pml pitch live-render                   # escribe guion.es.md, guion.en.md, tarjetas.md, versiones-cortas.md
uv run pytest tests/unit/test_live_pitch.py
```

**Esperado**: `ok: true`, `technical` entre 2 y 4, `short.10s` ≤ 10 s y `short.60s` ≤ 60 s en los dos idiomas,
`errors: []`. Cambiar una palabra de `guion.toml` sin volver a generar da `stale_render`.

Contrato: [contracts/live-pitch-cli.md](contracts/live-pitch-cli.md).

## B. Comprobar que el recorrido existe en la web

```bash
make app                                       # http://127.0.0.1:8000
```

Con `docs/elevator-pitch/guion.es.md` al lado, quien maneja la pantalla hace cada acción en orden:

1. cada ruta abre y muestra lo que dice la acción (etiquetas exactas de los botones);
2. cada `question` del guion, escrita en modo demostración, devuelve una respuesta con fuentes visibles;
3. la consola de planificación muestra la leyenda de datos sintéticos.

Si una etiqueta no coincide con la web, se corrige la acción en `guion.toml` y se vuelve a generar.

## C. Ensayo cronometrado (SC-001, SC-002, SC-006)

1. Jason y Roberto leen el guion en español con cronómetro, sobre la web, tres veces seguidas. Anotan los tiempos en
   la tabla de ensayos de `docs/elevator-pitch/README.md`. Cada uno debe quedar en 2:00 o menos y sin silencios de
   más de 3 s.
2. Lo mismo en inglés. Si la web en inglés (spec 039) no está, se muestra en español.
3. En el tercer ensayo, cada uno da su parte solo con `tarjetas.md`.

## D. Prueba con público (SC-003, SC-004)

Se presenta a 4 personas que no conocen el proyecto. Justo después, cada una dice qué hace Valer-IA, para quién es y
qué la hace distinta; al día siguiente, qué recuerdan. Se anota en el README cuántas aciertan (meta: 3 de 4).

## E. Aprobación (FR-015)

Un integrante revisa la lista de la skill (gancho en 8 s, sin palabras de moda, cliente como héroe, cierre con
invitación), llena `approved_by` y `approved_on` en `guion.toml` y vuelve a generar. `live-validate` muestra
`status: aprobado`.
