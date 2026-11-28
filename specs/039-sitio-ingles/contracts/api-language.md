# Contrato: idioma en el backend (spec 039)

El idioma es **opcional**. Sin él, cada ruta responde exactamente como hoy (español), así que WhatsApp, la CLI y las
pruebas existentes no cambian.

| Ruta | Cómo recibe el idioma | Qué cambia con `en` |
|---|---|---|
| `POST /api/chat`, `POST /api/chat/stream` | `language: "es" \| "en"` en el cuerpo | Respuesta del agente en inglés (aunque la pregunta sea en español), textos fijos con `localized()`, etiqueta de fuentes |
| `POST /api/threads/{id}/resume` | `language` en el cuerpo | Mensajes de aprobación en inglés |
| `GET /api/welcome` | `?lang=en` | Texto y presentación en inglés, mismas citas |
| `GET /api/showcase` | `?lang=en` | Títulos y descripciones de la vitrina |
| `POST /api/faq`, `POST /api/summary`, `POST /api/ask` | `language` en el cuerpo | Respuesta en inglés, citas iguales |
| `GET /api/v1/evidence/*` | `?lang=en` | Nombres visibles y descripciones de servicios, herramientas y evaluaciones (los identificadores no cambian) |
| `GET/POST /api/v1/planning/*` | `?lang=en` o `language` | Explicaciones del plan, límites y avisos («synthetic data») |
| `GET /api/channels/whatsapp` | `?lang=en` | `message = "Hi, Valer-IA"` y enlaces y QR con ese texto |
| Errores (`ApiV1Error` y sobre de error) | el idioma de la petición | `message` en inglés; `code` sin cambios |

Reglas:

- Un valor distinto de `es` o `en` se trata como ausente.
- Las citas `[U#]`, los `unit_id`, las URL y los títulos de las fuentes nunca se traducen.
- Los códigos de error y los identificadores no cambian con el idioma.
