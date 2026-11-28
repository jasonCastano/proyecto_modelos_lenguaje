# Quickstart: validar Valer-IA en inglés (spec 039)

## A. Pruebas automáticas

```powershell
$env:LANGSMITH_TRACING = "false"
uv run pytest tests/unit/test_i18n.py tests/api/test_language.py tests/unit/test_pitch_en.py
cd web; npx vitest run src/test/i18n; npm run build; cd ..
make check
make e2e
```

Esperado: todo en verde. El build falla si a `en.ts` le falta o le sobra una clave.

## B. Selector y persistencia

1. `make app` y abrir `http://127.0.0.1:8000/`.
2. Pulsar «EN»: toda la entrada pasa a inglés sin recargar; `<html lang="en">` y la URL con `?lang=en`.
3. Recorrer Agent, Planning, Evidence y WhatsApp: todo en inglés (SC-001).
4. Recargar y abrir `http://127.0.0.1:8000/whatsapp` en otra pestaña: sigue en inglés.
5. Abrir `http://127.0.0.1:8000/?lang=es`: vuelve a español y lo recuerda.

## C. Contenido del servidor

```powershell
curl.exe -s "http://127.0.0.1:8000/api/welcome?lang=en"
curl.exe -s "http://127.0.0.1:8000/api/channels/whatsapp?lang=en"
```

En la web en inglés: preguntar «¿Qué produce Manuelita?» y recibir la respuesta en inglés con sus fuentes.

## D. Video en inglés

```powershell
uv run pml pitch validate --lang en --json
uv run pml pitch narrate --lang en
uv run pml pitch align --lang en --json
uv run pml pitch graphics --lang en
uv run pml pitch assemble --lang en --json
uv run pml pitch check video/pitch/borrador/en/pitch-valeria.en.mp4 --lang en --json
```

El integrante revisa el borrador y, si lo aprueba, `uv run pml pitch publish --lang en`. Costo esperado en
Higgsfield: 0 USD.

## E. Diseño (skill `design-taste-frontend`)

copy-lint sobre las páginas renderizadas en los dos idiomas y capturas a 1440, 1024, 768 y 390 px: sin
desbordamiento, el selector cabe en la barra, contraste AA y declaración visible.

## Resultados

_(se completa al implementar)_
