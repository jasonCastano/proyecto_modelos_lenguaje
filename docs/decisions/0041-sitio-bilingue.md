# ADR 0041 — Valer-IA bilingüe: español e inglés americano con selector de idioma

- **Estado**: propuesta (requiere la aprobación de ambos integrantes, constitución §11)
- **Fecha**: 2026-11-28
- **Autor**: Roberto José Guerrero
- **Relacionadas**:
  - ADR 0035 (frontend profesional, spec 031) y ADR 0038 (pestaña WhatsApp, spec 032), cuya interfaz se traduce;
  - spec 029 (idioma del turno en WhatsApp), cuyo mecanismo reutiliza el chat de la web;
  - ADR 0032 y 0033 (video pitch), que gana una versión en inglés;
  - `specs/039-sitio-ingles/` (spec, plan, research, contratos, copy-en, tareas).

## Contexto

La plataforma estaba solo en español. El integrante pidió la misma interfaz en inglés americano, con una opción
para cambiar de idioma, sin perder la identidad de la spec 031. La constitución fijaba «UI en español».

## Decisión

1. **Selector «ES | EN»** en la barra (visible en todos los anchos). El idioma se resuelve así: `?lang=` del
   enlace → lo guardado en el navegador (`valeria.lang`) → el idioma del navegador → español. Se aplica sin
   recargar y se declara en `<html lang>`.
2. **Diccionarios propios, uno por área** (`web/src/i18n/messages/`), sin bibliotecas: el inglés se declara con el
   tipo del español, así que una traducción que falte o sobre no compila. Números y fechas con `Intl` (es-CO,
   en-US).
3. **El idioma viaja al servidor solo si es inglés** (`?lang=en` y `language: "en"`); en español no se envía
   nada y todo responde como antes.
4. **Servidor**: el idioma pedido manda sobre el detectado en el chat; respuestas fijas del agente con variantes
   `_en` (`prompts/conduct.md`, función `say()`); bienvenida en inglés con las mismas citas; Q&A, resumen y FAQ con
   una instrucción de idioma; textos fijos de Evidencia, Planificación, la vitrina y los errores desde
   `config/i18n/server.en.toml`. Las descripciones de herramientas se traducen solo en la respuesta de la API: el
   modelo las sigue leyendo en español. Identificadores, códigos de error, citas y títulos de fuentes no cambian.
5. **Video pitch en inglés** (fase C): el pipeline recibe `--lang en` y reutiliza los planos aprobados de
   `escenas.json` (con la sepia de 1864), sin gasto en Higgsfield (costo US$ 0). Solo cambian el guion
   (`guion.en.toml`, validado contra el español: mismos bloques, fuentes y momentos), la narración con la voz en
   inglés de `config/voice.toml` (Harper), la sincronía (`sincronia.en.json`), las tarjetas de perfil
   (`graficos/en/`) y los archivos publicados (`pitch-valeria.en.*`). Una tabla `[speech]` corrige solo la
   pronunciación («Valer-IA» se dice «Valer I A»; los subtítulos no cambian). Dos frases se acortaron para que
   la narración cupiera en el reajuste 0,7–1,25 de los planos. La web elige la versión del idioma activo y, si
   falta una, usa la española. El integrante aprobó el borrador el 2026-11-28.

## Alternativas descartadas

- **react-i18next o FormatJS**: peso y configuración para dos idiomas fijos; los tipos ya verifican la cobertura.
- **Rutas con prefijo `/en/`**: más cambios en el enrutador y en el servidor sin ganancia frente a `?lang=`.
- **Traducir en la web lo que llega del servidor**: duplicaría textos y no cubre las respuestas del agente.
- **Traducción automática en vivo**: costo, latencia y un servicio externo; el inglés se escribe y se revisa.

## Consecuencias

- Toda la interfaz y los textos fijos del servidor existen en los dos idiomas; las pruebas impiden publicar con un
  texto faltante y recorren las cinco áreas en inglés buscando restos en español.
- **WhatsApp**: como el canal ya marca el idioma de cada turno (spec 029), quien escribe en inglés recibe ahora el
  saludo, la despedida y los mensajes de identidad en inglés en lugar de español.
- El paquete de la web crece unos 20 KB comprimido (los dos idiomas viajan juntos).
- Quedan en español a propósito el resumen del plan que lee el modelo (`plan_card`), los valores `action` de los
  errores (la web los usa como códigos) y los mensajes de excepciones de módulos fuera de la API.
- Los commits, el código, los comentarios y la documentación del proyecto siguen en español.
