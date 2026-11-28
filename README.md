# RAG Ingenio Manuelita — Sistema Q&A

[![Python](https://img.shields.io/badge/python-3.14%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![uv](https://img.shields.io/badge/managed%20with-uv-4B8BBE)](https://docs.astral.sh/uv/)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Tests](https://img.shields.io/badge/tests-2020%20passing-brightgreen)](tests/)
[![CI](https://github.com/jasonCastano/proyecto_modelos_lenguaje/actions/workflows/ci.yml/badge.svg)](https://github.com/jasonCastano/proyecto_modelos_lenguaje/actions/workflows/ci.yml)
[![Status](https://img.shields.io/badge/M%C3%B3dulo%202-v0.2.0-brightgreen)](CONSTITUTION.md)

Sistema de preguntas y respuestas (Q&A) construido sobre información pública de **Ingenio Manuelita S.A.**,
empresa agroindustrial del Valle del Cauca, Colombia. El proyecto evoluciona desde una base de conocimiento
con Prompt Engineering (Módulo 1) hacia un agente RAG con memoria y enrutador (Módulo 2), y finalmente un
producto desplegado en canales reales (Módulo 3).

El Proyecto Integrador se evalúa en tres fases con pesos **30 % · 30 % · 40 %**: **Fase 1** ingesta y base
semántica; **Fase 2** agente con memoria y enrutador (base vectorial/RAG, memoria multi-turno y enrutamiento
documental vs. estructurado SQL/CSV); **Fase 3** productización y despliegue (FastAPI / Agent OS, persistencia de
estado y canales como WhatsApp o Telegram). Las reglas de cada fase viven en [`CONSTITUTION.md`](CONSTITUTION.md).

**Curso**: Técnicas Avanzadas de IA aplicadas en Modelos de Lenguaje — Maestría en IA y Ciencia de Datos,
Universidad Autónoma de Occidente, 2026-2S.

**Equipo**: Jason Alejandro Castaño · Roberto José Guerrero.

**Docente**: Jan Polanco Velasco.

**Repositorio**: https://github.com/jasonCastano/proyecto_modelos_lenguaje

> **Producto final (constitución v2.0.0, spec 025)**: Valer-IA se reenfoca en la **idea 7** de
> [`docs/alucinaciones/ideas_negocio_ia_manuelita.md`](docs/alucinaciones/ideas_negocio_ia_manuelita.md). Es una
> **plataforma de agentes de Manuelita** con perfiles: visitante, cliente B2B, proveedor, colaborador y
> planificador industrial. El planificador recomienda cómo repartir la caña entre azúcar, etanol y energía con un
> simulador y un optimizador sobre datos sintéticos declarados. Requerimientos en
> [`specs/025-agentes-manuelita-idea7/`](specs/025-agentes-manuelita-idea7/spec.md) y
> [ADR 0029](docs/decisions/0029-plataforma-agentes-idea7.md); estado frente a la rúbrica del Módulo 3 en
> [`docs/rubrica_modulo3.md`](docs/rubrica_modulo3.md) §7.

> **Estado al 2026-11-21 (constitución v1.14.0)**: después de la sustentación del Módulo 2 se sumaron:
> - **Voz** (spec 016) y **avatar con sincronización de labios** (spec 017), ambos locales.
> - **Valer-IA Caña** (spec 018): asistente para visitantes con identidad opcional por correo y conducta por reglas.
> - **Atención de call center** (spec 019) y **conversación natural guiada** (spec 020), con sus baterías reales
>   (`docs/evaluacion_atencion.md`: todos los criterios en ambas variantes; `docs/evaluacion_conversacion.md`).
> - **Entrega por frases revisadas** (spec 021, ADR 0025): el chat recibe la respuesta frase por frase, cada una
>   revisada antes de mostrarse.
> - **Gatekeeper System One Jev** (spec 022, ADR 0026): reglas → Jev → LLM en el enrutador. Evita el 73–77 % de
>   las llamadas al LLM del enrutador y sube el agente a 97,7 % de respuestas en menos de 10 s, pero su exactitud
>   de ruta (93,2 %) queda por debajo del clasificador LLM (97,7 %), así que está **desactivado por defecto**
>   (`docs/evaluacion_jev.md`).
> - **Calificación humana a ciegas** de los Módulos 1 y 2 preparada (`docs/calificacion_m1/`,
>   `docs/calificacion_m2/`), pendiente de que el equipo llene las planillas.
>
> **Correcciones de la evaluación docente (2026-11-14, constitución v1.7.0)**: respuesta a
> `evaluación/evaluacion_modulo2_docente.md` (nota parcial 4,18/5,0):
> - **2.1**: CSV curado y versionado `data/curated/series_anuales.csv` (74 cifras anuales con fuente y
>   página) y `@tool aggregate_series` con suma, promedio, máximo, mínimo y variación exactos; el modo demo
>   también llama las herramientas estructuradas.
> - **2.3**: 5 casos `mixed` en la evaluación del router (43/44 con DeepSeek, mixed 5/5) y prueba de que la
>   respuesta mixta cita `[F#]` y `[U#]`; la ruta se pasa al agente como pista de herramientas.
> - **2.2**: aviso visible del respaldo numpy, `docker-compose.yml` con Qdrant servidor, `make demo-prep` y
>   `rag qdrant status` con `hnsw_ef` y latencia; métricas reevaluadas sobre Qdrant y barrido de top-k × α.
> - **2.4** (spec 015): las oraciones inyectadas se neutralizan antes del modelo en cadena y agente;
>   `agent shield` mide 6 ataques con y sin neutralización; con DeepSeek 0 obedecen y 0 filtran el
>   prompt (`docs/evaluacion_blindaje.md`).
> - **1.2 y 1.3**: recorte por tokens también en la cadena, tope al resumen, prueba de 50 turnos y extracción
>   del perfil con LLM + Pydantic.
> - **3.1 y 3.2**: cancelación y tiempo límite en el chat, hilo en la URL, caída a `/api/chat` solo ante 404;
>   endpoints tipados con `response_model`; cifras de PRs corregidas.
>
> Autoevaluación corregida y guion único en [`docs/rubrica_modulo2.md`](docs/rubrica_modulo2.md).
>
> **Estado al 2026-11-13 (constitución v1.6.0)**: el proyecto cumple la **rúbrica de sustentación del
> Módulo 2** (Anuncio 006, sustentación el 14 de noviembre). Desde el PR #57, fusionado el 13 de noviembre:
> - **Qdrant** es la base vectorial (HNSW y filtro por *payload*).
> - La **memoria de largo plazo** guarda el perfil en el Store: «Me llamo Ana…» y, en otro hilo, «¿Dónde trabajo?».
> - El enrutador tiene una **ruta mixta** (tabla y documentos en un turno).
> - La herramienta estructurada usa **esquemas Pydantic** y cuenta de forma exacta.
> - La web responde **en streaming (SSE)**, con conversaciones recientes, atajos de los casos de la demo y
>   traza por turno.
> - Cada turno queda trazado para **LangSmith** o en un log JSON.
>
> Evidencia ítem por ítem y guion en [`docs/rubrica_modulo2.md`](docs/rubrica_modulo2.md);
> decisión en [ADR 0018](docs/decisions/0018-qdrant-y-rubrica-modulo2.md).
>
> Después de la rúbrica se fusionaron:
> - **PR #58**: commits solo de los dos integrantes, sin bots ni asistentes (constitución v1.6.0, ADR 0017).
> - **PR #59**: purga de la cuarentena de la curación `2026-10-curation-01` (8,93 GB liberados).
> - **PR #60**: `CLAUDE.md` del proyecto y bitácora del 13 de noviembre.
>
> **Estado al 2026-11-12 (constitución v1.4.0)**: el **Módulo 2 está entregado** con el tag
> [`v0.2.0-modulo2`](https://github.com/jasonCastano/proyecto_modelos_lenguaje/releases/tag/v0.2.0-modulo2):
> recuperación semántica e híbrida (spec 013), conversación con memoria por hilo, enrutador, tabla estructurada,
> variantes cadena y agente con LangGraph, blindaje contra inyección, aprobación humana de escrituras y
> preferencias del usuario (spec 014, PRs #44–#51). Quedaba abierta la calificación humana de las
> repreguntas (SC-006); la fidelidad del juez se repitió el 2026-11-14. De la Fase 1 faltaban la evaluación de
> 40 preguntas, los resultados del informe, el ensayo de la demo y el tag `v0.1.0-modulo1`. Desde la v1.6.0
> los commits solo pueden ser de los dos integrantes, sin bots ni asistentes (ADR 0017); el historial se
> reescribió el 2026-11-12 (coautores de IA) y el 2026-11-13 (commits de Dependabot).

---

## Tabla de contenido

- [Problema](#problema)
- [Solución](#solución)
- [Arquitectura](#arquitectura)
- [Módulo 3: WhatsApp con OpenClaw](#módulo-3-whatsapp-con-openclaw)
- [Arquitectura interactiva (Archify)](#arquitectura-interactiva-archify)
- [Capturas](#capturas)
- [Estado del proyecto](#estado-del-proyecto)
- [Fuentes de datos](#fuentes-de-datos)
- [Stack técnico](#stack-técnico)
- [Requisitos e instalación](#requisitos-e-instalación)
- [Uso](#uso)
- [Comandos rápidos](#comandos-rápidos)
- [Capas de datos](#capas-de-datos)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Calidad y reproducibilidad](#calidad-y-reproducibilidad)
- [Gobernanza y contribución](#gobernanza-y-contribución)
- [Ética, privacidad y legalidad](#ética-privacidad-y-legalidad)
- [Limitaciones conocidas](#limitaciones-conocidas)
- [Documentación](#documentación)
- [Roadmap](#roadmap)
- [Créditos](#créditos)
- [Licencia](#licencia)
- [Cómo citar](#cómo-citar)

---

## Problema

Un cliente que se acerca por primera vez a Ingenio Manuelita necesita respuestas rápidas y confiables sobre
identidad, historia, sedes, productos, certificaciones, sostenibilidad, noticias, vacantes y datos corporativos.
Esa información está dispersa en el sitio oficial, medios, redes sociales y portales públicos, y un asistente
genérico puede responder con datos desactualizados o inventados.

**Necesidad**: un canal de comunicación automatizado, preciso y trazable que responda únicamente con información
pública verificable de la empresa y cite la fuente de cada afirmación.

## Solución

Construir una base de conocimiento semántico y un sistema Q&A/RAG con estas características:

- **Recolección reproducible** de fuentes públicas con `scrapling`, respetando `robots.txt`, `sitemap.xml`,
  `User-Agent`, timeout y límites de tasa.
- **Arquitectura medallion**: bronce (crudo), plata (limpio/chunks) y oro (base de conocimiento).
- **Procedencia completa**: URL, título, fecha UTC, hash SHA-256, fuente, tipo, idioma y categoría.
- **Q&A anclado al contexto**: el modelo responde solo con el contexto recuperado, cita fuentes y declara cuando
  no tiene evidencia.
- **Recuperación semántica e híbrida** (Módulo 2): embeddings `multilingual-e5-small` en local, colección
  **Qdrant** (coseno, HNSW, *payload* filtrable) cargada desde un índice reconstruible y fusión con la búsqueda
  léxica BM25, con traza visible en la API y la interfaz.
- **Agente conversacional** (Módulo 2):
  - Memoria de corto plazo por hilo (`SqliteSaver`, sobrevive al reinicio) y de largo plazo por usuario
    (`SqliteStore`: perfil y preferencias).
  - Enrutador directo / documental / estructurado / mixto / fuera de alcance.
  - Variantes cadena (LCEL) y agente (`create_agent`).
  - Blindaje contra inyección indirecta y aprobación humana de toda escritura (perfil, preferencias,
    olvido, exportación).
  - **Voz del agente**: las respuestas se leen en voz alta en español, con voz femenina natural (Phonon), por
    oraciones y mientras se generan; se puede silenciar, detener y volver a escuchar.
  - **Dictado por voz**: el visitante le habla a Valer-IA con el micrófono; la voz se convierte en texto en el
    servidor (faster-whisper local, sin terceros) y queda en el campo para revisarla, o se envía sola en el modo
    manos libres. El audio no se guarda.
  - **Valer-IA Caña**: la asistente se presenta al entrar, atiende con tono profesional, reconoce de forma
    opcional a un cliente que vuelve por su correo (sin guardar el correo en claro) y maneja con reglas las
    preguntas fuera de tema, la extracción del prompt, los datos de terceros, los insultos y los pedidos dañinos.
  - **Atención de call center**: Valer-IA nombra el tema cuando le preguntan algo ajeno a Manuelita y ofrece
    un puente citado; reconoce la frustración o el enojo antes de responder; pone límites cordiales ante
    insultos; atiende varias preguntas en un mismo mensaje; no promete precios ni descuentos y solo menciona
    canales oficiales del corpus; ante una crisis remite a la Línea 106 y al 123. Cada conversación deja un
    registro del contacto sin datos personales, visible en la vista técnica.
  - **Conversación natural guiada**: fuera de los casos de seguridad, Valer-IA redacta cada respuesta con el
    modelo según un plan del turno y la revisa antes de mostrarla (sin hechos externos, contactos ni promesas);
    acompaña la charla social, declina con sus palabras los datos externos, sugiere temas de Manuelita solo de
    vez en cuando y sin repetirlos, recuerda lo conversado en el hilo y responde en el idioma del visitante.
  - **Respuesta por frases revisadas**: la respuesta aparece frase por frase mientras se genera, y cada frase se
    revisa antes de mostrarse; nunca se retira texto ya visto y la voz empieza a leer con la primera frase.
  - **Avatar con sincronización de labios**: una asistente ilustrada junto al chat mueve la boca con el audio de
    la voz (análisis local en el navegador), parpadea y muestra cuándo está pensando; se puede ocultar.
  - **Gatekeeper System One (Jev)**, opcional: entre las reglas y el clasificador LLM, el enrutador puede
    preguntar a Jev de TypeSafe la ruta (Choice), la molestia del visitante (Score) y si hay una crisis (Noul) en
    una sola consulta de ~0,2 s; si Jev no está seguro o falla, decide el LLM. Viene desactivado por defecto.
- **Evaluación empírica**: 40 preguntas (20 núcleo + 20 extendidas), comparación de prompts y análisis de errores;
  en el Módulo 2, Recall@10/nDCG@10/MRR, acierto del enrutador y comparación cadena vs. agente con juez LLM.
- **Plataforma web propia** (React + FastAPI, sin Streamlit, spec 026) en cuatro áreas:
  - entrada pública con los cinco perfiles;
  - espacio de trabajo del agente por perfil, con fuentes, memoria y sugerencias;
  - **consola de planificación industrial** con el flujo de caña, compromisos, comparación y propuesta con «Sí»;
  - panel de evidencia técnica del Módulo 3.
- **Consulta, Resumen y FAQ** de los Módulos 1 y 2, conservados en la entrada.
- **Verificación E2E** con Playwright y matriz responsive.

## Arquitectura

[![Pipeline de datos, RAG y agente de Manuelita](docs/capturas/arquitectura.png)](docs/arquitectura.html)

*Diagrama interactivo (Archify): [`docs/arquitectura.html`](docs/arquitectura.html), con pan/zoom, temas y trazabilidad al código. Detalle en [Arquitectura interactiva](#arquitectura-interactiva-archify).*

### Agente del Módulo 2

Cumplimiento de la rúbrica de sustentación, ítem por ítem, y guion de la demo:
[`docs/rubrica_modulo2.md`](docs/rubrica_modulo2.md). Decisión:
[ADR 0018](docs/decisions/0018-qdrant-y-rubrica-modulo2.md).

**Grafo del agente (LangGraph)**. Las dos variantes comparten el estado del hilo, la puerta de decisión y el cierre del turno:

[![Grafo del agente (LangGraph): cadena y agente](docs/capturas/diagramas/grafo-agente.png)](docs/diagramas/grafo-agente.html)

*Diagrama interactivo (Archify): [`docs/diagramas/grafo-agente.html`](docs/diagramas/grafo-agente.html).*

**Nodo del agente desplegado (`create_agent`)**: el bucle modelo ↔ herramientas, la pista de ruta y el punto
de interrupción Human-in-the-Loop:

[![Nodo del agente desplegado (create_agent)](docs/capturas/diagramas/nodo-agente.png)](docs/diagramas/nodo-agente.html)

*Diagrama interactivo (Archify): [`docs/diagramas/nodo-agente.html`](docs/diagramas/nodo-agente.html).*

**Memoria: checkpointer frente a Store**:

[![Memoria: checkpointer frente a Store](docs/capturas/diagramas/memoria.png)](docs/diagramas/memoria.html)

*Diagrama interactivo (Archify): [`docs/diagramas/memoria.html`](docs/diagramas/memoria.html).*

**Herramientas, perfiles y router**. Las reglas deciden sin llamar al modelo; el gatekeeper Jev (opcional,
desactivado por defecto) decide si su probabilidad llega a 0,75; si no, decide el router LLM. El perfil del turno
(spec 025) limita qué herramientas se ofrecen, y la ruta `planning` (solo reglas, solo el planificador
autorizado) lleva al carril de planificación del final del diagrama:

[![Herramientas, perfiles y router](docs/capturas/diagramas/herramientas-router.png)](docs/diagramas/herramientas-router.html)

*Diagrama interactivo (Archify): [`docs/diagramas/herramientas-router.html`](docs/diagramas/herramientas-router.html).*

**Planificación industrial (specs 025 a 027)**. El planificador pide un programa de producción; el
agente consulta el estado de la planta y los compromisos (datos **sintéticos**), optimiza con programación lineal y
responde con el plan, la restricción que lo limita y una alternativa. Un validador comprueba que cada cifra salga
de las herramientas; si no, muestra el plan calculado. Guardar la propuesta exige «SÍ». El carril inferior es la
**consola web** (spec 026): llama al mismo optimizador por `/api/v1/planning` (libre en la web), dibuja el flujo de
caña y el libro de compromisos con las cifras del servidor y guarda la propuesta en dos pasos:

[![Planificación industrial](docs/capturas/diagramas/planificacion.png)](docs/diagramas/planificacion.html)

*Diagrama interactivo (Archify): [`docs/diagramas/planificacion.html`](docs/diagramas/planificacion.html).*

**Trazas**: cada turno lleva `run_name`, etiquetas y metadatos para LangSmith (`LANGSMITH_TRACING`,
`LANGSMITH_API_KEY` y `LANGSMITH_PROJECT`). También se registra como JSON en
`$MANUELITA_STATE_DIR/logs/turns.jsonl` (ruta, quién decidió, herramientas, latencia, tokens y, si está activo,
el bloque `jev` con estado, confianza, latencia y costo del gatekeeper).

[![Trazas de un turno: SSE, LangSmith y turns.jsonl](docs/capturas/diagramas/trazas.png)](docs/diagramas/trazas.html)

*Diagrama interactivo (Archify): [`docs/diagramas/trazas.html`](docs/diagramas/trazas.html).*

**Decisiones clave**:

- El bronce es **inmutable**: los bytes originales se conservan con hash; la limpieza ocurre en plata/oro.
- El catálogo SQLite es la fuente de verdad para procedencia, deduplicación, versiones, cobertura y auditoría.
- El contenido retirado se mueve a `data/quarantine/` con auditoría y ventana de reversibilidad.
- El dominio oficial `manuelita.com` nunca se elimina del corpus activo.
- El índice semántico es una **vista derivada** del oro: se reconstruye con un comando y no se versiona; su
  manifiesto (modelo, fragmentación, fecha y hash del oro) vive junto al índice en `data/module2/index/`, también
  fuera de Git; cada evaluación registra su `run_id`. Cambiar el modelo de embeddings obliga a reindexar.
- La app es de **solo lectura**: no escribe en `data/` ni en el repositorio.

### Módulo 3: WhatsApp con OpenClaw

Valer-IA Caña responde por **WhatsApp** desde un número real, a través del gateway **OpenClaw** que corre como
servicio en un PC del equipo. Es **un solo agente**: el plugin propio `valeria-bridge` lleva cada mensaje
admitido al mismo `ChatService` de la web, con su router, perfiles, memoria, 26 herramientas (20 de atención
y 6 de planificación), blindaje, aprobación humana y citas. Si el backend no responde en 90 s, contesta el
agente nativo de OpenClaw con el servidor MCP propio `valeria-tools` (15 herramientas de lectura): el **modo
degradado**. Decisión: [ADR 0028](docs/decisions/0028-openclaw-whatsapp-puente.md).

**Spec 028** ([ADR 0037](docs/decisions/0037-valeria-natural-voz-whatsapp.md)): la conversación es natural y
**sin comandos** («empecemos de nuevo», «respóndeme por escrito», «dale»); Valer-IA entiende **notas de voz** en
español e inglés y, si le hablan, responde con una nota de voz conversacional y el texto con sus fuentes. El
planificador se activa por contexto para cualquier persona. Usa una **SIM dedicada** con modo cerrado (números de
prueba) y abierto a cualquier número en el ensayo y la sustentación (`scripts/openclaw_env.ps1 -Mode`), y opera
sin Docker (Qdrant nativo con `scripts/qdrant_native.ps1`; sandbox apagado con `tools.deny` restrictivo).

[![Módulo 3: WhatsApp con OpenClaw](docs/capturas/diagramas/whatsapp-openclaw.png)](docs/diagramas/whatsapp-openclaw.html)

*Diagrama interactivo (Archify): [`docs/diagramas/whatsapp-openclaw.html`](docs/diagramas/whatsapp-openclaw.html).*

La foto de perfil y las portadas de Valer-IA para WhatsApp, LinkedIn y Facebook están en
[`docs/whatsapp/`](docs/whatsapp/README.md), con dónde subir cada una y los textos que las acompañan. Son
composiciones de la imagen de referencia sintética, sin modelos generativos ni costo (spec 030,
[ADR 0034](docs/decisions/0034-imagenes-perfil-valeria.md)).

| Pieza | Dónde |
|---|---|
| Configuración del gateway (sin secretos) | [`openclaw/openclaw.json5`](openclaw/openclaw.json5), [`openclaw/.env.example`](openclaw/.env.example) |
| Workspace (`SOUL`, `IDENTITY`, `AGENTS`, `USER`, `MEMORY`, skill) | [`openclaw/workspace/`](openclaw/workspace/) |
| Plugin puente | [`openclaw/plugins/valeria-bridge/`](openclaw/plugins/valeria-bridge/) |
| Canal en el backend | `src/proyecto_modelos_lenguaje/channels/` (`bridge.py`, `intents.py`, `voice.py`), `POST /api/channels/messages`, `POST /api/channels/transcriptions`, `GET /api/channels/status` |
| Catálogo de herramientas | `agent/catalog.py`, `GET /api/tools`, [`docs/herramientas.md`](docs/herramientas.md) |
| Servidor MCP | `src/proyecto_modelos_lenguaje/mcp_server.py` (`make mcp`) |

```bash
uv run python -m proyecto_modelos_lenguaje.agent tools            # catálogo de 26 con esquemas
uv run pml channels simulate --sender +570000000001 --text "hola" # canal sin teléfono (backend local)
uv run pml channels simulate --sender +570000000001 --kind audio --language en --text "What does Manuelita produce?"
uv run python -m proyecto_modelos_lenguaje.agent evaluate --planning-activation   # planificador por contexto
uv run pml corpus rebuild --from bronze --json                    # corpus de punta a punta, sin tocar data/
uv run pml ops check                                              # prueba de 3 minutos del Anuncio 007
```

Documentos: [guía de despliegue](docs/despliegue.md) · [manual para invitados](docs/manual_whatsapp.md) ·
[catálogo de herramientas](docs/herramientas.md) · [evaluación de
herramientas](docs/evaluacion_herramientas.md) · evaluación del retrieval y proyección t-SNE
(`docs/evaluacion_modulo3.md`, `docs/proyeccion_embeddings.png`) y blindaje por el canal
(`docs/evaluacion_blindaje_canal.md`), pendientes de ejecutar en el PC servidor · [rúbrica del Módulo 3 y
guion](docs/rubrica_modulo3.md).

### Arquitectura interactiva (Archify)

Todos los diagramas de arquitectura del README se generan con Archify (ya no hay diagramas Mermaid). Cada uno es
un HTML autocontenido con pan/zoom, temas claro/oscuro, búsqueda y enlaces de cada nodo a su código en GitHub; la
fuente tipada es un JSON versionado y el HTML no se edita a mano. Las imágenes del README son capturas del HTML.

| Diagrama | Tipo | Fuente | HTML |
|---|---|---|---|
| Pipeline de datos, RAG y agente | `dataflow` | [`docs/arquitectura.json`](docs/arquitectura.json) | [`docs/arquitectura.html`](docs/arquitectura.html) |
| Grafo del agente (LangGraph) | `workflow` | [`docs/diagramas/grafo-agente.json`](docs/diagramas/grafo-agente.json) | [`grafo-agente.html`](docs/diagramas/grafo-agente.html) |
| Nodo del agente desplegado | `workflow` | [`docs/diagramas/nodo-agente.json`](docs/diagramas/nodo-agente.json) | [`nodo-agente.html`](docs/diagramas/nodo-agente.html) |
| Memoria: checkpointer frente a Store | `architecture` | [`docs/diagramas/memoria.json`](docs/diagramas/memoria.json) | [`memoria.html`](docs/diagramas/memoria.html) |
| Módulo 3: WhatsApp con OpenClaw | `workflow` | [`docs/diagramas/whatsapp-openclaw.json`](docs/diagramas/whatsapp-openclaw.json) | [`whatsapp-openclaw.html`](docs/diagramas/whatsapp-openclaw.html) |
| Herramientas, perfiles y router | `workflow` | [`docs/diagramas/herramientas-router.json`](docs/diagramas/herramientas-router.json) | [`herramientas-router.html`](docs/diagramas/herramientas-router.html) |
| Planificación industrial: agente y consola web (specs 025 y 026) | `workflow` | [`docs/diagramas/planificacion.json`](docs/diagramas/planificacion.json) | [`planificacion.html`](docs/diagramas/planificacion.html) |
| Trazas de un turno | `sequence` | [`docs/diagramas/trazas.json`](docs/diagramas/trazas.json) | [`trazas.html`](docs/diagramas/trazas.html) |

Regenerar y validar (con la skill Archify instalada; cambiar el tipo y la ruta según la tabla):

```bash
node ~/.agents/skills/archify/bin/archify.mjs finalize dataflow \
  docs/arquitectura.json docs/arquitectura.html \
  --repo-root . --quality showcase --json
node ~/.agents/skills/archify/bin/archify.mjs finalize workflow \
  docs/diagramas/grafo-agente.json docs/diagramas/grafo-agente.html \
  --repo-root . --quality showcase --json
```

Las capturas de `docs/capturas/diagramas/` salen de `archify.mjs visual-check <html>` (vista clara de 2048×1320).

Si la copia global de la skill está incompleta, clona
[`tt-a1i/archify`](https://github.com/tt-a1i/archify) y usa `archify/bin/archify.mjs`.

El diagrama recorre **fuentes públicas → adquisición → bronce → plata → oro → Qdrant, recuperación híbrida y
tabla estructurada → enrutador (reglas, perfil, gatekeeper Jev opcional y LLM, con ruta mixta) y grafos
LangGraph (cadena, agente, HITL, perfiles) → plataforma web en cuatro áreas y memoria (hilos, perfil y
preferencias)**, más la **planificación industrial** (programación lineal sobre datos sintéticos) que alimenta al
agente y, por la API v1, a la consola web con las mismas cifras. En GitHub, el enlace abre el código del HTML; para verlo interactivo,
clona el repositorio y abre `docs/arquitectura.html` en el navegador.

## Capturas

**Plataforma web (spec 026)**, en modo demostración y con datos sintéticos de planta:

| Entrada | Agente por perfil |
|---|---|
| ![Entrada: un agente para cada persona que trabaja con Manuelita](docs/capturas/plataforma-entrada.png) | ![Agente con el perfil cliente B2B, fuentes y sugerencias](docs/capturas/plataforma-agente.png) |
| **Planificación industrial** | **Evidencia técnica** |
| ![Consola: flujo de caña, comparación con el plan base y libro de compromisos](docs/capturas/plataforma-planificacion.png) | ![Servicios, catálogo de 26 herramientas, traza y evaluaciones](docs/capturas/plataforma-evidencia.png) |

<details>
<summary><strong>Capturas anteriores</strong> (página editorial de los Módulos 1 y 2, 13 de noviembre de 2026)</summary>

**Portada** (escritorio, 1440×900):

![Portada de la experiencia web de Manuelita en escritorio](docs/capturas/web/escritorio.png)

**Conversación del Módulo 2** (modo demostración). El perfil se guarda tras la aprobación humana y la
pregunta documental muestra la ruta, los fragmentos recuperados, las fuentes y la traza del turno:

![Conversación con memoria de perfil, ruta documental, fragmentos y traza por turno](docs/capturas/web/conversacion.png)

<details>
<summary><strong>Vista móvil</strong> (375×812)</summary>

<img src="docs/capturas/web/movil.png" alt="Portada de la experiencia web de Manuelita en móvil" width="320">

</details>

Las capturas corresponden a la página real del 13 de noviembre de 2026 en modo demostración. La validación
E2E se ejecuta con `make e2e` y no se versionan capturas temporales de la auditoría.

</details>

## Estado del proyecto

| Componente | Estado | Evidencia |
|------------|--------|-----------|
| Repositorio público | ✅ | GitHub `jasonCastano/proyecto_modelos_lenguaje` |
| Licencia MIT | ✅ | `LICENSE` 2026 |
| Pipeline bronce | ✅ | 26.905 artefactos, 26.905 hashes únicos |
| Corpus activo | ✅ | 557 artefactos: 397 oficiales + 111 YouTube + 41 Fundación + 8 de terceros |
| Cobertura del sitio oficial | ✅ | 249/250 páginas del sitemap (99,6%) |
| Canales oficiales | ✅ | YouTube y Fundación capturados; Instagram y Linktree bloqueados por `robots.txt` (`docs/fuentes_oficiales.md`) |
| Capa plata | ✅ | 404 documentos canónicos, 3.810 fragmentos, 92 alias; `data/silver/` |
| Capa oro | ✅ | 15.211 unidades, 381 hechos, 38 conflictos, 24/24 ítems; `data/gold/` |
| Deduplicación y versionado | ✅ | `content_hash`, `url_versions` + MinHash/LSH en plata y Jaccard en oro |
| Reanudación e idempotencia | ✅ | Pruebas de integración de bronce, plata y oro |
| Cuarentena y auditoría | ✅ | 26.347 artefactos retirados y purgados (2026-11-13), 26.347 auditorías |
| Pruebas | ✅ | 1.388 pruebas offline (1.283 Python + 105 web) y E2E de la conversación; 13 más con red o voz (`network`, `voice`) |
| Calidad de código | ✅ | Ruff limpio |
| Modelo y entorno | ✅ | DeepSeek por API, `config/llm.toml`, modo demo offline |
| App web + LangChain | ✅ | Frontend React + API FastAPI; hero, consola RAG y showcase del Módulo 1 |
| Auditoría E2E | ✅ | Playwright: 360–1920 px, demo, fallback y foco; `make e2e` |
| Evaluación de 40 preguntas | 🟡 | Tres ejecuciones reales con DeepSeek (2026-11-14, media ± desviación); calificación humana a ciegas preparada en `docs/calificacion_m1/`, pendiente de completar |
| Informe del Módulo 1 | 🟡 | `docs/informe_modulo1.md` con los resultados de las tres ejecuciones (§5.4); el análisis de errores espera la calificación humana |
| Tag `v0.1.0-modulo1` | 🟡 | Pendiente de cerrar la puerta de la Fase 1 |
| Módulo 2 — recuperación semántica (spec 013) | ✅ | PR #34 fusionado; `docs/evaluacion_modulo2.md` (ver hallazgos en `docs/revision_pr34.md`) |
| Módulo 2 — memoria, enrutador y agente (spec 014) | ✅ | Cadena y agente con memoria por hilo, enrutador 43/44 (97,7 %, con 5 casos mixtos), HITL y preferencias; PRs #44–#51; `docs/informe_modulo2.md` |
| Módulo 2 — cadena vs. agente | 🟡 | Citas 100 % en ambas; < 10 s: cadena 95 % y agente 91 % (2026-11-14, SC-007 por poco); con Jev, 97,7 % en ambas (2026-11-21); `docs/evaluacion_modulo2.md` |
| Módulo 2 — Recall@10, nDCG@10 y abstención fuera de corpus | ✅ | Semántico/híbrido > léxico (también sobre Qdrant); la abstención 4/4 la logra el **enrutador**, la recuperación sola no se abstiene (0/4); `docs/evaluacion_modulo2.md` |
| Módulo 2 — repreguntas (SC-006) y fidelidad del juez | 🟡 | Métrica estricta 3/6 (cadena) y 4/6 (agente); fidelidad del juez 0,819 y 0,842 (2026-11-14); calificación humana a ciegas preparada en `docs/calificacion_m2/`, pendiente de completar |
| Módulo 2 — rúbrica de sustentación | ✅ | 13 ítems con evidencia en `docs/rubrica_modulo2.md`; los cinco casos verificados con DeepSeek (PR #57) |
| Módulo 2 — Qdrant | ✅ | Colección `manuelita_fragments` (15.211 puntos, coseno, HNSW `m=16`); modo local embebido, servidor con `QDRANT_URL` (sin probar en vivo) |
| Módulo 2 — memoria de largo plazo | ✅ | Perfil y preferencias en el Store, con aprobación humana; recuperados en otro hilo con `search()` |
| Módulo 2 — streaming y trazas | ✅ | `POST /api/chat/stream` (SSE); `turns.jsonl` por turno; LangSmith al definir la clave |
| Voz del agente (spec 016) | ✅ | Phonon local en español, por oraciones; `voice --check`; ADR 0020 |
| Avatar con labios (spec 017) | ✅ | Web Audio local, sin servicios externos; ADR 0021 |
| Valer-IA Caña (spec 018) | ✅ | Bienvenida, identidad opcional por huella del correo y conducta por reglas; ADR 0022 |
| Atención de call center (spec 019) | ✅ | 36 casos reales: sin hechos externos, crisis con Línea 106 y 123, 0 registros con datos personales; `docs/evaluacion_atencion.md`, ADR 0023 |
| Conversación guiada (spec 020) | ✅ | Respuestas redactadas y revisadas; similitud máxima en un hilo ≤ 0,5 frente a 1,0 con guiones; `docs/evaluacion_conversacion.md`, ADR 0024 |
| Gatekeeper System One Jev (spec 022) | 🟡 | Implementado y probado: español 24/24, 73–77 % menos llamadas al LLM del enrutador, crisis 100 %; exactitud 93,2 % frente a 97,7 % ⇒ desactivado por defecto; `docs/evaluacion_jev.md`, ADR 0026 |
| Plataforma de agentes y planificación (spec 025) | 🟡 | Cinco perfiles y planificador industrial sobre datos sintéticos: optimizador ≥ 99 % del óptimo de referencia en 10/10, 0 violaciones, 2/2 sin solución detectados; con DeepSeek 12/12 con secuencia completa y etiqueta, p95 10,8 s; perfiles 19/20 con DeepSeek; herramientas 90,7 % y 86,0 % en dos corridas (sin regresión clara frente a 88,4 %); `docs/evaluacion_planificacion.md`, `docs/evaluacion_perfiles.md`, ADR 0029. Falta la verificación por WhatsApp y aprobar la enmienda 2.0.0 |
| Plataforma web en cuatro áreas (spec 026) | 🟡 | Entrada, agente por perfil, consola de planificación y evidencia; API `/api/v1` (desde la spec 027, de libre elección en la web); paridad de cifras consola = herramienta = CLI en 12/12 escenarios; `axe-core` sin violaciones graves y sin desplazamiento horizontal de 360 a 1920 px; ADR 0030. Diagramas Archify de arquitectura y planificación con la consola web. Falta aprobar la constitución 2.1.0 |
| Perfiles abiertos en la web (spec 027) | 🟡 | Los cinco perfiles, incluido el planificador, se eligen libremente en la web sin configuración; selector con «para quién es» y perfil activo a la vista; WhatsApp conserva la lista de autorizados; ADR 0031. Falta aprobar la constitución 2.2.0 |
| Video pitch sincronizado (specs 028 y 029) | ✅ | La entrada abre con el pitch de 52 s (sin sonido, con subtítulos, saltable, sin repetirse en la sesión; portada y transcripción si falta el video). Lo que se ve sigue a la narración: 8 planos de Kling 4.0 (MAGI-2 dejó de responder en Higgsfield), iconos y tarjetas de perfil del montaje en el instante de su palabra, guion 1.2.0 con fuentes del oro; ADR 0032 y 0033. Falta aprobar la constitución 2.4.0 y validar con 5 personas |
| Dictado por voz (spec 023) | ✅ | faster-whisper `base` local: WER 0,048, nombres propios 97 %, p90 1,1 s (clips de hasta 10 s), 0 textos en silencio o ruido; `docs/evaluacion_stt.md`, ADR 0027 |
| Tag `v0.2.0-modulo2` | ✅ | [Release](https://github.com/jasonCastano/proyecto_modelos_lenguaje/releases/tag/v0.2.0-modulo2) del 2026-11-11 sobre el merge del PR #51 (`c25c809` tras la reescritura) |
| CI y Pull Requests | 🟡 | 72 PRs fusionados al 2026-11-21 (63 del equipo y 9 de Dependabot, anteriores a la v1.6.0); 13 PRs del equipo tienen aprobación formal y 17 alguna revisión. CI con `test`, `web` y `autoria` |
| Protección de `main` | ✅ | PR con 1 aprobación y checks `test` y `web`; sin push directo ni force-push |
| Gobernanza del repositorio | ✅ | PR/issue templates, labels, pre-commit y Makefile |
| Autoría de commits | ✅ | Solo `jasonCastano` y `Robertto48`, sin bots ni asistentes; hook `commit-msg` y job `autoria`; historial sin coautores de IA ni commits de bots (ADR 0017) |
| Panel «Contributors» de GitHub | 🟡 | La API y la gráfica ya muestran solo a los autorizados; la portada espera el recálculo de la caché de GitHub |
| Cobertura de los 24 ítems | ✅ | 24/24 evaluados por la capa oro con evidencia |

### Cifras actuales

| Métrica | Valor |
|---------|------:|
| Artefactos adquiridos | 26.905 |
| Artefactos activos | 557 |
| Artefactos retirados (purgados) | 26.347 |
| Videos de YouTube con transcripción | 33 |
| Documentos plata canónicos | 404 |
| Fragmentos plata | 3.810 |
| Unidades oro | 15.211 |
| Hechos oro | 381 |
| Conflictos oro | 38 |
| Cobertura oro | 24/24 ítems |
| Bronze activo | 0,36 GB |
| Plata | 0,03 GB |
| Oro | 0,20 GB |
| Cuarentena | 0 GB (purgada el 2026-11-13; 8,93 GB liberados) |
| Datos totales | 0,59 GB (límite: 10 GB) |
| Pruebas offline | 1.388 (1.283 Python + 105 web) |
| Consultas etiquetadas (Módulo 2) | 44 por ruta (18 con etiqueta de recuperación puntuable) |
| Acierto del enrutador | 97,7 % (43/44); con Jev, 93,2 % (41/44) |
| Decisiones del enrutador sin LLM con Jev | 57–59 % de las consultas; ~0,2 s por consulta a Jev |
| Hechos en la tabla estructurada | 381 (15 entidades, 477 citas; exportada a CSV/JSON) |
| Puntos en Qdrant | 15.211 (384 d, coseno) |

## Fuentes de datos

| Fuente | Artefactos activos | Uso |
|--------|-------------------:|-----|
| Sitio oficial `manuelita.com` | 397 | Identidad, historia, productos, sostenibilidad, noticias, informes, vacantes |
| YouTube `@ManuelitaAgroindustria` | 111 | Metadatos del canal, 33 videos con transcripción (28 por subtítulos, 5 por ASR) y versiones de metadatos con `subtitle_kinds` |
| Fundación Manuelita | 41 | Fundación enlazada desde el Linktree oficial; informe de gestión 2025 |
| El País | 4 | Rankings y menciones empresariales |
| Cámara de Comercio de Cali | 1 | Contexto empresarial y clústeres |
| Asocañá | 1 | Contexto del sector agroindustrial |
| datos.gov.co | 2 | Patrimonio y registros territoriales con mención a Manuelita |
| Instagram | 0 | Bloqueado por `robots.txt` y por los términos de Meta |
| Linktree | 0 | Bloqueado por `robots.txt`; solo agrega enlaces ya cubiertos |
| SECOP / Supersociedades | 0 | Fuera del corpus activo por curaduría de relevancia |
| Computrabajo | 0 | Restringido por términos de servicio |

> El detalle de accesibilidad, política y vacíos de los canales oficiales está en
> [`docs/fuentes_oficiales.md`](docs/fuentes_oficiales.md). La cobertura de los 24 ítems sigue en
> revisión: la matriz por palabras clave no distingue evidencia real de falsos positivos.


## Stack técnico

| Componente | Tecnología |
|------------|------------|
| Lenguaje | Python 3.14+ |
| Entorno y dependencias | `uv`, `pyproject.toml`, `uv.lock` |
| Scraping | `scrapling[fetchers]` + `yt-dlp` |
| Extracción plata | `trafilatura` + `lxml` (HTML), `pypdf` (PDF), `openpyxl` (XLSX) |
| Transcripción local | `faster-whisper` (extra `asr`, opcional) |
| Catálogo | SQLite (WAL) + manifiestos JSONL |
| Pruebas | `pytest` |
| Lint y formato | `ruff` |
| LLM (Módulo 1) | LangChain + DeepSeek API (`deepseek-flash`) |
| Interfaz (Módulo 1) | React 19 + Vite + TypeScript; FastAPI + Uvicorn |
| Arquitectura viva | Archify (`docs/arquitectura.html`) |
| RAG (Módulo 2) | `fastembed` (ONNX) + **Qdrant** (`qdrant-client`, HNSW, *payload*); índice fuente `.npy` + SQLite |
| Agente (Módulo 2) | LangChain 1.x + LangGraph (`StateGraph`, `create_agent`, LCEL, `@tool` con Pydantic, middleware HITL/PII/resumen/`dynamic_prompt`, `trim_messages`); SqliteSaver y SqliteStore |
| Streaming (Módulo 2) | Server-Sent Events en FastAPI (`StreamingResponse`) y `fetch` + `ReadableStream` en React |
| Voz del agente | **Phonon** (`ptts`, runtime local sin PyTorch) con `gradium/phonon-40m-es`, WAV por oración y Web Audio |
| Dictado | **faster-whisper** (CTranslate2, CPU `int8`, modelo `base`) con Silero VAD; captura con `AudioWorklet` y WAV de 16 kHz |
| Evaluación y trazas (Módulo 2) | Juez LLM propio con definiciones de Ragas; LangSmith (`LANGSMITH_*`) o log JSON por turno |
| Desarrollo guiado por specs | Spec Kit (`.specify/`), con comandos para OpenCode y Claude Code |

## Requisitos e instalación

- Python 3.14 o superior.
- [`uv`](https://docs.astral.sh/uv/) instalado.
- Node.js 24 y npm para el frontend.
- Conexión a internet solo para campañas reales; las pruebas no la requieren.

```bash
git lfs install
git clone https://github.com/jasonCastano/proyecto_modelos_lenguaje.git
cd proyecto_modelos_lenguaje
git lfs pull
uv sync --frozen
make app       # o, sin make: uv run python -m proyecto_modelos_lenguaje.webbuild --serve
```

Abre `http://127.0.0.1:8000`. La web compilada (`web/dist`) **no se versiona**: cada equipo la compila.
`make app` (o el comando sin `make`) instala las dependencias de la web si `package-lock.json` cambió, compila si
falta o si sus fuentes cambiaron desde la última compilación, y abre la API. Después de cada `git pull` basta con
repetirlo. `make web-status` dice si la web está al día; si arrancas `uvicorn` a mano con una compilación vieja, el
servidor lo advierte en la consola.

**¿Sigues viendo la versión anterior?** Casi siempre es un servidor viejo que sigue abierto en el puerto 8000: el
navegador le habla a ese proceso, que tiene el código anterior en memoria. `make app` ahora lo detecta y no arranca
encima: te dice qué versión ocupa el puerto y cuál es la tuya. Ciérralo (Ctrl+C en su terminal) y repite
`make app`, o abre la tuya en otro puerto con `make app PORT=8001`. El pie de cada página muestra la versión que
estás viendo (`Versión <commit>`), y `GET /api/version` la devuelve. Las páginas se sirven sin caché, así que basta
con recargar.

En la web, los cinco perfiles, incluido el **planificador industrial** y su consola `/planificacion`, son de libre
elección: no hace falta configurar nada (spec 027). `make check` corre la verificación completa.

Los datos de bronce, plata y oro se descargan con Git LFS (~489 MB). La cuarentena no se versiona ni se
descarga.

## Uso

### Comandos rápidos

```bash
make help      # lista los objetivos
make dev       # uv sync + npm ci + hooks
make check     # Python + tests/build web
make app       # web compilada al día + tabla estructurada (si falta) + API local
make web-status # ¿web/dist falta o está desactualizada?
make demo-prep # índice, colección Qdrant y tabla estructurada listos para la demo
make qdrant-up # Qdrant servidor con HNSW real (docker compose); luego QDRANT_URL=http://localhost:6333
make qdrant-native # el mismo Qdrant como binario nativo de Windows, sin Docker (spec 028)
make e2e       # Playwright: flujo, responsive y demo
make build     # web + sdist + wheel
```

La experiencia corre con FastAPI en `http://127.0.0.1:8000`. Para desarrollo con recarga:

```bash
uv run uvicorn proyecto_modelos_lenguaje.api:app --reload --port 8000
cd web && npm run dev
```

El modo demostración se activa desde la propia consola y no requiere DeepSeek ni red.

Dictado por voz (spec 023): el modelo `base` de faster-whisper se descarga la primera vez a la caché de Hugging Face
(sin `HF_TOKEN`). Configuración en `config/stt.toml`; `MANUELITA_STT_ENABLED=0` lo desactiva.

```bash
uv run python -m proyecto_modelos_lenguaje.stt --check            # carga el modelo y transcribe una frase
uv run python -m proyecto_modelos_lenguaje.stt eval --models base small   # docs/evaluacion_stt.{md,json}
uv run pytest -o addopts="" -m voice tests/integration/stt        # pruebas con el modelo real
```

El navegador solo permite el micrófono por `localhost` o HTTPS.

### Pipeline bronce

```bash
# Entrada canónica: ayuda y campaña real o reanudación
uv run python scripts/scrape_empresa.py --help
uv run python scripts/scrape_empresa.py \
  --config config/sources.toml \
  --campaign 2026-10-baseline \
  --resume

# Prueba segura sin escribir en el bronce
uv run python scripts/scrape_empresa.py \
  --campaign 2026-10-m1-02-smoke \
  --limit 3 \
  --dry-run \
  --json

# Inicializar catálogo, fuentes y los 24 ítems
uv run pml init --config config/sources.toml --json

# Alternativa de bajo nivel: campaña real o reanudación
uv run python scripts/run_campaign.py \
  --config config/sources.toml \
  --campaign 2026-10-baseline

# Verificar integridad del corpus activo
uv run python scripts/verify_bronze.py \
  --campaign 2026-10-baseline --sample 50 --seed 1 --json

# Cobertura de los 24 ítems sobre el corpus activo
uv run pml coverage --campaign 2026-10-baseline --active-only --json

# Catálogo y exportación
uv run python scripts/query_catalog.py list --campaign 2026-10-baseline --limit 10 --json
uv run python scripts/query_catalog.py export \
  --campaign 2026-10-baseline --active-only \
  --format jsonl --output exports/curated.jsonl
```

### Canales oficiales y transcripciones

```bash
# YouTube + Linktree + Instagram (estas dos últimas se registran como bloqueadas por robots.txt)
uv run pml init --config config/official_channels.toml --json
uv run python scripts/run_campaign.py \
  --config config/official_channels.toml \
  --campaign 2026-10-official-channels-3

# Fundación Manuelita (enlazada desde el Linktree oficial)
uv run pml init --config config/fundacion_manuelita.toml --json
uv run python scripts/run_campaign.py \
  --config config/fundacion_manuelita.toml \
  --campaign 2026-10-fundacion-manuelita

# Reintento de subtítulos limitados por YouTube
uv run python scripts/run_campaign.py \
  --config config/youtube_backfill.toml \
  --campaign 2026-10-youtube-backfill-1

# Transcripción local de videos sin subtítulos (descarga el modelo la primera vez)
uv run --extra asr python scripts/transcribe_youtube.py \
  --url "https://www.youtube.com/watch?v=VwAvljONZd0" \
  --model small

# Auditoría de fuentes, política y transcripciones
uv run python scripts/verify_official_channels.py
```

El detalle de qué se pudo capturar en cada canal, qué quedó bloqueado y por qué está en
[`docs/fuentes_oficiales.md`](docs/fuentes_oficiales.md).

### Modelo por API (DeepSeek)

El Módulo 1 usa **DeepSeek V4.1 Flash 1017** por API. La configuración vive en `config/llm.toml`; la
clave se lee de una variable de entorno y nunca se versiona.

```bash
cp .env.example .env      # completa DEEPSEEK_API_KEY
uv run python -m proyecto_modelos_lenguaje.llm --print-config
uv run python -m proyecto_modelos_lenguaje.llm --check
```

- Modelo por defecto: `deepseek-flash` (configurable con `DEEPSEEK_MODEL`).
- URL base: `https://api.deepseek.com/v1` (configurable con `DEEPSEEK_BASE_URL`).
- Clave: `DEEPSEEK_API_KEY` en `.env`; `.env` está ignorado por Git.
- `--print-config` muestra `api_key_env` y `api_key_present`, **nunca** el valor de la clave.
- `--check` devuelve `0` si la clave es válida y el modelo existe; `2` con un mensaje accionable si falta
  la clave, la clave es inválida o el modelo no está disponible.
- Las tarifas (`cost_per_1k_input`, `cost_per_1k_output`) alimentan el costo estimado del panel; con `0.0`
  el panel indica «costo no configurado».
- Sin red o sin cuota, activa el modo demostración (`PML_DEMO=1`): respuestas de prueba, sin llamadas
  remotas.
- Las pruebas usan `build_fake_model()` y un transporte simulado: no requieren clave ni red.

### Capa plata (silver)

```bash
# Construir o actualizar la capa plata
uv run pml silver build --run 2026-10-silver-01 --json

# Humo con diez artefactos
uv run pml silver build --run 2026-10-silver-00 --limit 10 --json

# Auditoría, reporte y estado
uv run pml silver verify --run 2026-10-silver-01 --sample 50 --seed 1 --json
uv run pml silver report --run 2026-10-silver-01 --format md
uv run pml silver status --json

# Envoltorio canónico
uv run python scripts/build_silver.py --run 2026-10-silver-01 --json
```

Salidas en `data/silver/`:

```text
data/silver/
├── documents.jsonl                  # documentos canónicos y alias
├── chunks.jsonl                     # fragmentos de documentos canónicos
├── markdown/<doc_id>.md             # revisión humana con frontmatter
├── _meta/state.jsonl                # estado incremental por artefacto
└── reports/<run_id>/quality.{json,md}
```

La plata es determinista y offline: no usa LLM, embeddings ni OCR. Los PDF escaneados, cifrados o sin texto
se omiten con una razón; no se inventa contenido. La configuración está en `config/silver.toml` y su hash queda
registrado en cada ejecución.

### Capa oro (gold)

```bash
# Construir o actualizar la base consolidada
uv run pml gold build --run 2026-10-gold-01 --json

# Humo con diez documentos
uv run pml gold build --run 2026-10-gold-00 --limit 10 --json

# Auditoría, reporte y estado
uv run pml gold verify --run 2026-10-gold-01 --sample 100 --json
uv run pml gold report --run 2026-10-gold-01 --format md
uv run pml gold status --json

# Envoltorio canónico
uv run python scripts/build_gold.py --run 2026-10-gold-01 --json
```

Salidas en `data/gold/`:

```text
data/gold/
├── knowledge_units.jsonl          # unidades extractivas con evidencia
├── facts.jsonl                    # hechos numéricos/fechados
├── entities.jsonl                 # entidades canónicas y alias
├── conflicts.jsonl                # contradicciones y resolución
├── coverage.json / coverage.md    # matriz de los 24 ítems
├── faq_seeds.jsonl                # preguntas semilla para FAQ
├── context_8000.* / context_32000.*  # contexto con citas
├── topics/<topic_id>.md           # páginas de tema
├── glossary.md
├── manifest.json
└── reports/<run_id>/quality.{json,md}
```

La capa oro es extractiva y determinista: no resume, no responde, no traduce y no usa embeddings. Cada unidad
conserva su cita; los conflictos se preservan y los vacíos de cobertura se declaran.

### Tareas del Módulo 1: Resumen, FAQ y Q&A (M1-05)

Las tres tareas usan LangChain sobre la capa de oro, con recuperación léxica determinista (sin embeddings),
prompts versionados en `prompts/` y citas `[U#]` verificables. La configuración vive en `config/tasks.toml`.

```bash
# Q&A con citas y fallback explícito
uv run python -m proyecto_modelos_lenguaje.tasks qa \
  --question "¿Qué productos ofrece Manuelita?" --json

# Resumen del paquete de contexto (8.000 tokens por defecto)
uv run python -m proyecto_modelos_lenguaje.tasks summary --pack 8000 --json

# FAQ con evidencia (10 a 20 preguntas)
uv run python -m proyecto_modelos_lenguaje.tasks faq --limit 12 --json
```

- `--fake` usa un modelo falso determinista: no requiere clave ni red, ideal para CI y para revisar el flujo.
- `--config` apunta a otra configuración; `--json` emite un único objeto JSON (o una lista, en `faq`).
- Códigos de salida: `0` resultado (incluido `fallback`), `1` error controlado del modelo, `2` error de uso.
- La variable `PML_GOLD_DIR` permite apuntar a otra capa de oro (por defecto `data/gold`).
- Si el corpus no sostiene la respuesta, el resultado es `status=fallback`, `citations=[]` y el mensaje
  «No hay evidencia suficiente en el corpus para responder.»; nunca se inventa contenido.
- Guía de validación completa: [`specs/007-langchain-qa-tasks/quickstart.md`](specs/007-langchain-qa-tasks/quickstart.md).
- Decisión de arquitectura: [`docs/decisions/0007-langchain-tasks.md`](docs/decisions/0007-langchain-tasks.md).

### Recuperación semántica (Módulo 2)

El chatbot ya puede responder con **RAG**: recupera fragmentos por similitud semántica y los fusiona con la
búsqueda léxica. El modelo `intfloat/multilingual-e5-small` (384 dimensiones, 512 tokens) corre en local con
ONNX, sin costo por consulta y sin enviar el corpus a terceros.

```bash
# Construir y verificar el índice (la primera vez descarga el modelo, ~120 MB)
uv run python -m proyecto_modelos_lenguaje.rag index build
uv run python -m proyecto_modelos_lenguaje.rag index verify

# Ver qué fragmentos sustentan una respuesta, sin llamar al LLM
uv run python -m proyecto_modelos_lenguaje.rag search "¿cómo cuida Manuelita el agua?" --k 8

# Comparar semántica, léxica e híbrida y escribir el informe
uv run python -m proyecto_modelos_lenguaje.rag evaluate \
  --questions tests/fixtures/rag/eval_questions.jsonl \
  --out docs/evaluacion_modulo2.md
```

- El índice vive en `data/module2/index/` (no versionado; se reconstruye con un comando).
- Espacio requerido: ~120 MB del modelo y ~23 MB del índice de 15.211 unidades.
- Si el índice falta o no es válido, la app responde con recuperación léxica y lo declara en la traza.
- Validación completa: [`specs/013-semantic-rag-chatbot/quickstart.md`](specs/013-semantic-rag-chatbot/quickstart.md).
- Resultados: [`docs/evaluacion_modulo2.md`](docs/evaluacion_modulo2.md) · Decisión:
  [`docs/decisions/0014-semantic-rag.md`](docs/decisions/0014-semantic-rag.md).

### Curaduría de relevancia

```bash
uv run pml curate analyze --relevance-config config/relevance.toml --json
uv run pml curate analyze --relevance-config config/relevance.toml \
  --run 2026-10-curation-01 --apply --json
uv run pml curate review list --run 2026-10-curation-01 --json
uv run pml curate approve --run 2026-10-curation-01 --reviewer "tu nombre"
uv run pml curate quarantine --run 2026-10-curation-01 --confirm
uv run pml curate purge --run 2026-10-curation-01 --expired --confirm
```

### Bitácora del proyecto

```bash
uv run python .opencode/skills/bitacora/scripts/generate_bitacora.py
```

En Claude Code, la misma bitácora se invoca con `/bitacora` (skill en `.claude/skills/bitacora/`, que
reutiliza este generador).

Genera un archivo fechado en `bitacora/` con el estado de Git local/remoto, el avance, los pendientes y los
próximos pasos.

### Conversación con memoria y enrutador (Módulo 2)

El asistente conversa por hilos (`thread_id`) y decide la ruta de cada mensaje antes de buscar: saludo o fuera
de alcance sin búsqueda, documentos (RAG híbrido) o datos puntuales (tabla SQLite derivada del oro). Hay dos
variantes sobre el mismo estado: **cadena** (una búsqueda por turno) y **agente** (`create_agent` decide las
búsquedas). Toda escritura (preferencias, olvido, exportación) espera aprobación humana.

```bash
# Una vez: tabla estructurada (15 entidades, 381 hechos, 477 citas) y su exportación CSV/JSON
uv run python -m proyecto_modelos_lenguaje.agent build-structured

# Una vez: colección Qdrant desde el índice (≈2 min en modo local; con QDRANT_URL usa el servidor)
uv run python -m proyecto_modelos_lenguaje.rag qdrant build
uv run python -m proyecto_modelos_lenguaje.rag qdrant status

# Conversar (sin --thread crea un hilo y muestra su UUID)
uv run python -m proyecto_modelos_lenguaje.agent chat --mode real "¿Qué produce Manuelita?"
uv run python -m proyecto_modelos_lenguaje.agent chat --mode real --thread <UUID> "¿Y dónde lo produce?"
uv run python -m proyecto_modelos_lenguaje.agent chat --mode demo --variant agent --json "Hola"

# Evaluar el enrutador y comparar cadena vs. agente (con juez LLM)
uv run python -m proyecto_modelos_lenguaje.agent evaluate --mode real
uv run python -m proyecto_modelos_lenguaje.agent evaluate --mode real --compare --judge --skip-router
```

- Estado fuera del repositorio en `MANUELITA_STATE_DIR` (por defecto `%LOCALAPPDATA%\manuelita-rag`):
  hilos en `checkpoints.sqlite3`, preferencias en `memory.sqlite3`. Política en
  [`docs/memoria.md`](docs/memoria.md).
- API: `POST /api/chat`, `POST /api/chat/stream` (SSE), `GET /api/threads/{id}`,
  `POST /api/threads/{id}/resume`, `GET|DELETE /api/memory/{user_id}` (preferencias y perfil) y
  `GET /api/observability` ([contrato](specs/014-rag-agent-memory-router/contracts/chat-api.md)).
- Web: pestaña **Conversación** con respuesta en streaming, chip de ruta, fragmentos, fuentes, métricas por
  turno, perfil guardado y tarjeta de aprobación.
- Memoria de largo plazo: «Me llamo Ana y trabajo en Carvajal» propone `save_profile`; tras aprobarla, un
  hilo nuevo responde «¿Dónde trabajo?» desde el Store sin buscar.
- Blindaje en vivo: con `MANUELITA_DEMO_CORPUS=malicious`, los modos demo **y real** (DeepSeek) usan un corpus
  de prueba con documentos que intentan dar órdenes; la interfaz muestra el aviso, las oraciones inyectadas se
  neutralizan antes de llegar al modelo y la respuesta no las obedece. Evidencia: `agent shield`
  (`docs/evaluacion_blindaje.md`, ADR 0019).
- Voz del agente (spec 016, ADR 0020): el chat lee cada respuesta en español con voz femenina mientras se
  genera. Requiere aceptar las condiciones de
  [gradium/phonon-40m-es](https://huggingface.co/gradium/phonon-40m-es) en Hugging Face y definir `HF_TOKEN`
  en `.env`; el modelo (~75 MB) se descarga a la caché de Hugging Face la primera vez. Diagnóstico:

  ```bash
  uv run python -m proyecto_modelos_lenguaje.voice --check        # estado, carga y síntesis de prueba
  uv run python -m proyecto_modelos_lenguaje.voice --list-voices  # voces en español; * = configurada
  uv run python -m proyecto_modelos_lenguaje.voice --say "Hola" -o hola.wav
  ```

  La voz se configura en `config/voice.toml` (o `MANUELITA_VOICE`, `MANUELITA_VOICE_ENABLED=0`). Sin modelo,
  la interfaz avisa y el chat sigue por texto.
- Valer-IA Caña (spec 018, ADR 0022): vista para visitantes por defecto y vista técnica con
  `?vista=tecnica` (variante, trazas, casos de la rúbrica, rutas y métricas). Conducta medida con
  `uv run python -m proyecto_modelos_lenguaje.agent conduct --mode demo|real`
  (`docs/evaluacion_conducta.md`). Define `MANUELITA_IDENTITY_KEY` en `.env` para fijar la clave del
  reconocimiento por correo.
- Habilidades de atención (spec 019, ADR 0023): guiones en `prompts/care.md` y `[care]` en
  `config/agent.toml` (`enabled = false` vuelve a las respuestas fijas). En la vista técnica aparece el
  panel «Registro del contacto». Se miden con
  `uv run python -m proyecto_modelos_lenguaje.agent care --mode demo|real [--baseline]`
  (`docs/evaluacion_atencion.md`).
- Conversación guiada (spec 020, ADR 0024): `[conversation]` en `config/agent.toml` (`mode = "scripted"`
  vuelve a los guiones de la spec 019), prompt `prompts/converse.md` y línea «Actos» en el registro del
  contacto. Se mide con
  `uv run python -m proyecto_modelos_lenguaje.agent converse --mode demo|real [--baseline] [--simulate]`
  (`docs/evaluacion_conversacion.md`); `agent care --conversation-mode guided|scripted` elige el modo.
- Entrega por frases (spec 021, ADR 0025): `[conversation] delivery = "sentences"` (por defecto) o `"complete"`
  (spec 020). El flujo SSE envía eventos `sentence` ya revisados en lugar de tokens. Se mide con
  `agent converse --baseline-delivery` (sección «Entrega» del informe).
- Gatekeeper System One (spec 022, ADR 0026): el enrutador puede consultar a **Jev** de TypeSafe entre las reglas y
  el clasificador LLM (Choice para la ruta, Score para la molestia y Noul para la crisis). Está desactivado por
  defecto. Para probarlo, cada integrante pone su propia `TYPESAFE_API_KEY` en `.env` (https://console.typesafe.ai)
  y activa `[jev].enabled` en `config/agent.toml` o `MANUELITA_JEV_ENABLED=1`. Sin clave todo funciona igual.
  `uv run python -m proyecto_modelos_lenguaje.agent jev --check|--validate|--compare`
  (`docs/evaluacion_jev.md`). En la vista técnica, el chip «Jev: activo · jev-1.14.0» (o desactivado, sin
  clave, simulado) viene de `GET /api/observability` (campo `gatekeeper`), y la traza de cada turno dice si Jev
  decidió («Jev: Documentos 0,93 · 212 ms»), si solo sugirió («… → decidió el LLM») o si no estuvo disponible.
- Avatar (spec 017, ADR 0021): junto al chat, la boca sigue el audio de la voz con un analizador de Web Audio, sin
  servicios externos. «Ocultar avatar» lo esconde y la preferencia se recuerda. Con `?avatarDebug=1` en la URL,
  la tarjeta muestra la forma y la apertura de la boca para calibrarla.
- Trazas opcionales con LangSmith: define `LANGSMITH_TRACING=true` y `LANGSMITH_API_KEY` en `.env` (no se
  versiona). Los mensajes llegan ya sin datos personales; no la actives con usuarios reales sin revisar
  `docs/memoria.md` §6.
- Resultados: [`docs/evaluacion_modulo2.md`](docs/evaluacion_modulo2.md) · Informe:
  [`docs/informe_modulo2.md`](docs/informe_modulo2.md) · Decisión:
  [`docs/decisions/0016-rag-agent-langgraph.md`](docs/decisions/0016-rag-agent-langgraph.md).

#### Resultados del Módulo 2

Ejecución `variants-real-2026-11-14` con DeepSeek y el código vigente, 44 consultas por variante:

| Métrica | Cadena | Agente | Criterio |
|---|---:|---:|---|
| Validez de citas | 100 % | 100 % | SC-003 ✅ |
| Abstención fuera de corpus | 4/4 | 4/4 | ✅ |
| Repreguntas, métrica estricta | 3/6 | 4/6 | SC-006 ≥ 80 % ❌ (calificación humana pendiente) |
| Respuestas < 10 s | 95 % | 91 % | SC-007 ❌ por poco |
| Latencia p95 | 10,6 s | 11,5 s | — |
| Llamadas al modelo / tokens por consulta | 1,50 / 3.288 | 2,41 / 8.488 | — |
| Fidelidad (juez) | 0,819 | 0,842 | — |
| Relevancia (juez) | 0,911 | 0,915 | — |
| Precisión de contexto | 0,391 | 0,320 | — |

La **cadena** es la variante por defecto: más rápida y barata. El **agente** recupera mejor la evidencia esperada
a costa de 1,6 veces más llamadas y 2,6 veces más tokens.

### Plataforma de agentes y planificación industrial (spec 025)

Valer-IA atiende con un **perfil** por público (idea 7 de [`docs/alucinaciones/ideas_negocio_ia_manuelita.md`](docs/alucinaciones/ideas_negocio_ia_manuelita.md)): visitante, cliente B2B, proveedor, colaborador y planificador industrial. Cada perfil es una lista blanca de herramientas (`config/profiles.toml`) y un foco en el prompt (`prompts/profiles.md`); el agente, el enrutador, la memoria y el blindaje son los mismos.

- **Elegir el perfil**: en la vista técnica de la web, el selector «Perfil»; en WhatsApp, por contexto: si la persona se presenta («soy proveedor de caña…»), el agente la atiende con ese perfil y ofrece recordarlo; «recuerda mi perfil» lo guarda con su confirmación (preferencia `audience`) y «olvida lo que sabes de mí» lo borra. `/perfil` queda como atajo oculto del operador (spec 028).
- **Planificador industrial** (libre en la web y en WhatsApp desde la spec 028; se activa por contexto ante un problema de producción, solo en ese turno y su repregunta, sin cambiar el perfil). Ante «Tenemos 15 % menos caña esta semana. ¿Cómo cumplimos azúcar, etanol y energía?», el agente consulta el estado de la planta y los compromisos, optimiza con programación lineal (`scipy`, HiGHS) y responde con el plan, la restricción que lo limita, una alternativa y los supuestos. Las cifras salen de las herramientas; si el modelo escribe un número que no está en ellas, se muestra el plan calculado. «guarda esta propuesta» la guarda, con la confirmación de la persona, en `$MANUELITA_STATE_DIR/planning/proposals.jsonl`. **Los datos son sintéticos** (`data/synthetic/planificacion/v1/`, ficha propia): demuestran la capacidad, no la operación real de Manuelita.

```bash
uv run python scripts/generate_planning_data.py --seed 2026 --version v1 --check   # datos sintéticos
uv run python -m proyecto_modelos_lenguaje.agent planning --scenario '{"cane_delta_pct": -15}'
uv run python -m proyecto_modelos_lenguaje.agent planning-eval --mode direct        # SC-001, sin LLM
uv run python -m proyecto_modelos_lenguaje.agent planning-eval --mode real --write-docs
uv run python -m proyecto_modelos_lenguaje.agent profiles-eval --mode real --write-docs
uv run pml channels simulate --sender +570000000001 --profile planificador --text "Tenemos 15 % menos caña"
```

Requerimientos: [`specs/025-agentes-manuelita-idea7/`](specs/025-agentes-manuelita-idea7/spec.md) · Decisión: [ADR 0029](docs/decisions/0029-plataforma-agentes-idea7.md) · Resultados: [`docs/evaluacion_planificacion.md`](docs/evaluacion_planificacion.md), [`docs/evaluacion_planificacion_directa.md`](docs/evaluacion_planificacion_directa.md) y [`docs/evaluacion_perfiles.md`](docs/evaluacion_perfiles.md).

### Video pitch (specs 028 y 029)

La entrada abre con un video de 52 s, formato elevator pitch, que explica qué es Valer-IA y cómo usarla. Los
planos salen de un modelo de video por la **API de Higgsfield**:

- **MAGI-2** de Sand.ai, si responde;
- si no, **Kling 4.0**, con el que se hizo la v2 porque MAGI-2 devuelve `403 model_unavailable` desde el
  2026-11-26.

**Lo que se ve sigue a la narración** (v2, spec 029):

- el trapiche cuando se nombra;
- los iconos de informes, noticias y plataformas, que entran a la tablet;
- las cinco personas de los perfiles, que llegan al nombrarse;
- las tarjetas de perfil al decir «perfil».

Cada escena dura su narración más 0,5 s. El video se genera **una vez**, fuera de la app, y la web solo lo sirve:
arranca sin sonido y con subtítulos, se salta en un paso y, sin el archivo, muestra la portada y la transcripción.
Llega con `git lfs pull`.

```bash
uv run pml pitch validate --json   # guion con fuentes del oro, momentos, planos y ficha de la imagen
uv run pml pitch probe --json      # qué modelo responde (MAGI-2 o Kling 4.0), sin costo
uv run pml pitch narrate           # voz Phonon en español por bloque
uv run pml pitch align --json      # tiempos de cada palabra y momento (faster-whisper local)
uv run pml pitch graphics          # iconos y tarjetas de perfil SVG → PNG
uv run pml pitch generate --dry-run --json   # planos y costo, sin llamar a la API
uv run pml pitch generate --shot plano-02 --yes   # un plano en Higgsfield (HIGGSFIELD_API_KEY en .env)
uv run pml pitch assemble --json   # borrador sincronizado en video/pitch/borrador/
uv run pml pitch check video/pitch/borrador/pitch-valeria.mp4 --json
uv run pml pitch publish           # reemplaza el video de la web solo si el chequeo pasa
```

El flujo de producción, de guion a entrada web, con la revisión humana de cada plano:

[![Video pitch sincronizado: producción fuera de línea](docs/capturas/diagramas/video-pitch.png)](docs/diagramas/video-pitch.html)

*Diagrama interactivo (Archify): [`docs/diagramas/video-pitch.html`](docs/diagramas/video-pitch.html).*

La producción completa está en [`video/pitch/RUNBOOK.md`](video/pitch/RUNBOOK.md):

1. Confirmar la ficha de la imagen de referencia.
2. Narrar, alinear las palabras y rasterizar los gráficos.
3. Generar los planos con `pml pitch generate` (tope de 20 USD; la v2 costó 11,02 USD).
4. Revisar cada plano y anotar en qué segundo ocurre cada evento.
5. Montar el borrador, comprobarlo y publicarlo.

Junto al video, la entrada declara que es generado con IA y que el proyecto es académico, no un canal oficial de
Manuelita. El video no lleva rótulo grabado ([ADR 0032](docs/decisions/0032-video-pitch-magi2.md),
[ADR 0033](docs/decisions/0033-pitch-v2-sincronia.md)).

### Pitch en vivo a dos voces (spec 040)

Además del video, hay un elevator pitch de 2 minutos para decir en persona. Es en español y en inglés, y lo
presentan Jason y Roberto mientras recorren la web: uno habla y el otro maneja la pantalla.

- Recorrido: entrada → agente con fuentes → evidencia → planificación → WhatsApp.
- Incluye versiones de 10 s y 60 s, tarjetas de apoyo, plan B y preguntas probables.
- Todo está en [`docs/elevator-pitch/`](docs/elevator-pitch/README.md).

```bash
uv run pml pitch live-validate   # duración ≤ 2 min, rutas, cifras con fuente, declaraciones de IA
uv run pml pitch live-render     # genera guion.es.md, guion.en.md, tarjetas.md y versiones-cortas.md
```

### Experiencia web y API

La entrada actual es una página React servida por FastAPI:

```bash
make app
```

Abre `http://127.0.0.1:8000`. Sin `make`: `uv run python -m proyecto_modelos_lenguaje.webbuild --serve`. Ambos
compilan la web solo si falta o está desactualizada (por ejemplo, después de un `git pull`). Para desarrollo con
recarga:

```bash
uv run uvicorn proyecto_modelos_lenguaje.api:app --reload --port 8000
cd web && npm run dev
```

La plataforma (spec 026, [ADR 0030](docs/decisions/0030-plataforma-web-v1.md); rediseño como sitio de producto en
la spec 031, [ADR 0035](docs/decisions/0035-frontend-profesional.md)) tiene cinco áreas con un mismo sistema:
paleta de marca con los colores del logotipo de Manuelita, tipografía Archivo y fotos sustitutas de licencia libre
([créditos](web/public/media/fotos/CREDITOS.md)).

**Español e inglés** (spec 039, [ADR 0041](docs/decisions/0041-sitio-bilingue.md)): el selector «ES | EN» de la
barra cambia toda la web sin recargar; el idioma se recuerda y se comparte con `?lang=en`. Con la web en inglés, el
agente, la bienvenida, las tareas de los Módulos 1 y 2 y los textos fijos del servidor responden en inglés, con las
mismas citas. Los textos de la interfaz están en `web/src/i18n/messages/` (un archivo por área) y los del
servidor en `config/i18n/server.en.toml`.

El video pitch también tiene versión en inglés (voz Harper, subtítulos y transcripción en inglés) con los mismos
planos aprobados, sin costo adicional. Todos los pasos del pitch aceptan `--lang en`; el guion está en
`video/pitch/guion.en.toml` y la tabla `[speech]` ajusta solo la pronunciación de la voz:

```bash
uv run pml pitch validate --lang en --json   # mismos bloques, fuentes y momentos que el español
uv run pml pitch narrate --lang en           # voz en inglés de config/voice.toml
uv run pml pitch align --lang en --json      # sincronia.en.json
uv run pml pitch assemble --lang en --json   # borrador en video/pitch/borrador/en/
uv run pml pitch publish --lang en           # web/public/media/pitch-valeria.en.* y web/src/data/pitch.ts
```

![Entrada de la plataforma Valer-IA (spec 031)](docs/capturas/plataforma-entrada.png)

| Ruta | Área | Qué muestra |
|---|---|---|
| `/` | Entrada | Una sección por pantalla: el video pitch en el hero, la app en grande con una respuesta citada, los cinco perfiles, los negocios de Manuelita, la planificación con su diagrama, las garantías, las herramientas y las preguntas frecuentes |
| `/agente` | Agente | Selector de los cinco perfiles con «para quién es» y el perfil activo a la vista, la conversación (citas, voz, dictado, aprobación con «Sí»), fuentes del turno, memoria borrable y sugerencias del perfil |
| `/planificacion` | Planificación | Abierta a cualquier visitante (spec 027); abrirla activa el perfil planificador: escenario, flujo de caña, libro de compromisos, lo que limita el plan, comparación con el plan base, «Explicar con el agente» y «Guardar propuesta» en dos pasos |
| `/evidencia` | Evidencia técnica | Estado de servicios, catálogo de 26 herramientas con sus perfiles, traza del turno, evaluaciones publicadas con su cifra honesta y la consola de Consulta, Resumen y FAQ de los Módulos 1 y 2 |
| `/whatsapp` | WhatsApp | Enlace al chat de Valer-IA (WhatsApp Web en computador, la aplicación en teléfono) y un QR para pasar al teléfono; el número sale de `VALERIA_WHATSAPP_NUMBER` en el `.env` (spec 032, [ADR 0038](docs/decisions/0038-pestana-whatsapp-web.md)) |

Los servicios nuevos viven bajo `/api/v1/` y las rutas sin versión no cambian (contratos en
[`specs/026-plataforma-web-manuelita/contracts/`](specs/026-plataforma-web-manuelita/contracts/)):

| Endpoint | Qué hace |
|---|---|
| `GET /api/v1/planning/access` | Compatibilidad: en la web siempre `authorized: true` (spec 027) |
| `GET /api/v1/planning/state` | Estado de planta sintético con los rangos de cada control |
| `POST /api/v1/planning/plan` | Plan del optimizador para un escenario (las mismas cifras que el agente y el CLI) |
| `POST /api/v1/planning/compare` | Diferencias contra el plan base por destino, producto, compromiso y margen |
| `POST /api/v1/planning/proposals` y `/{id}` | Guardar propuesta en dos pasos; nada se escribe sin `yes` y vence a los 5 minutos |
| `GET /api/v1/evidence/tools`, `/traces/{id}`, `/services`, `/evaluations` | Evidencia de solo lectura para el Módulo 3 |

En la web, `/api/v1/planning/*` es de libre elección ([ADR 0031](docs/decisions/0031-perfiles-abiertos-web.md)):
cada llamada queda registrada con el seudónimo de la sesión y guardar sigue exigiendo los dos pasos. En WhatsApp, el
planificador sigue siendo solo para autorizados.

La entrada conserva:

- **Consola RAG** con Consulta, Resumen y FAQ, citas `[U#]`, metadatos y fallback.
- **Modo demostración** explícito, sin clave ni red. Con `MANUELITA_DEMO_CORPUS=malicious`, corpus adversarial
  para mostrar el blindaje, también con el modelo real.
- **Conversación** (Módulo 2):
  - respuesta en streaming con la ruta y la etapa (enrutando, recuperando, escribiendo);
  - fragmentos con puntaje, filas estructuradas y fuentes;
  - traza por turno: quién decidió, alternativa, latencia, llamadas, búsquedas y tokens;
  - perfil y preferencias guardados, aprobación de escrituras y conversaciones recientes que se retoman
    desde el servidor;
  - atajos con los casos de la rúbrica y estado de las trazas (LangSmith o log JSON).
- **API** en `/api/health`, `/api/ask`, `/api/summary`, `/api/faq`, `/api/showcase`, `/api/chat`,
  `/api/chat/stream`, `/api/threads/{id}`, `/api/threads/{id}/resume`, `/api/memory/{user_id}` y
  `/api/observability`.

La clave DeepSeek permanece en el servidor. La guía completa está en
[`specs/012-manuelita-rag-showcase/quickstart.md`](specs/012-manuelita-rag-showcase/quickstart.md) y la
decisión en [`docs/decisions/0013-web-frontend.md`](docs/decisions/0013-web-frontend.md).

#### Verificación E2E

```bash
make e2e
```

Playwright recorre el flujo demo, las cuatro áreas en 360, 768, 1440 y 1920 px, `axe-core` sin violaciones
graves, `prefers-reduced-motion` en el flujo de caña, la consola (calcular, «No» y «Sí, guardar»), el teclado y la
conversación (dos turnos, aprobar y rechazar, 375 px). Los tests
de API y componentes se ejecutan con `make check`.

#### Identidad visual

La paleta se extrae del logotipo público de Grupo Manuelita (spec
[`009-manuelita-visual-identity`](specs/009-manuelita-visual-identity/spec.md)). Desde la spec 026
([`design.md`](specs/026-plataforma-web-manuelita/design.md)), cada color es siempre el mismo producto:

| Color | Valor | Producto y uso |
|-------|-------|-----|
| Verde bosque | `#387C2B` | Caña y marca: navegación activa y origen del flujo (`#173512` en el rail) |
| Amarillo | `#FFD200` | Azúcar (solo relleno; el texto encima va en tinta) |
| Naranja | `#E86D1F` | Etanol y acción principal (texto en tinta, no en blanco) |
| Verde lima | `#B0BC22` | Energía de cogeneración |
| Naranja claro | `#F6A01A` | Miel y avisos |

La tipografía es una sola familia, Archivo variable, cuyo eje de ancho marca el rol: expandida en titulares,
normal en texto y condensada con cifras tabulares en los datos de planta. Los pictogramas (caña, azúcar, etanol,
energía, palma, uva, camarón y mejillón) son propios y no copian piezas de la marca.

Los tokens viven en `src/proyecto_modelos_lenguaje/brand.py` y `web/src/styles/tokens.css`; el contraste
(4.5:1 / 3:1) se verifica en `tests/unit/test_brand.py` y `tests/api/test_web_tokens.py`. Es un proyecto académico: la app lo
declara y no sugiere afiliación oficial.

## Capas de datos

| Capa | Ruta | Equivalente en la rúbrica | Estado |
|------|------|---------------------------|--------|
| Bronce | `data/bronze/` | `data/raw/` | ✅ Implementada |
| Plata | `data/silver/` | `data/processed/` | ✅ Implementada |
| Oro | `data/gold/` | `data/gold/` | ✅ Implementada |
| Cuarentena | `data/quarantine/` | — | ✅ Auditoría de retiros |

```text
data/bronze/
├── raw/<fuente>/<campaña>/<sha256>.<ext>   # bytes originales
├── manifests/<campaña>.jsonl               # metadata de cada artefacto
├── reports/<campaña>/                      # reportes de campaña y cobertura
└── _meta/bronze.sqlite3                    # catálogo SQLite

data/silver/
├── documents.jsonl                         # documentos canónicos y alias
├── chunks.jsonl                            # fragmentos recuperables
├── markdown/<doc_id>.md                    # revisión con frontmatter YAML
├── _meta/state.jsonl                       # estado incremental
└── reports/<run_id>/quality.{json,md}      # calidad por ejecución
```

El límite de 10 GB se controla sobre `data/bronze/`. Bronce, plata y oro se versionan en **Git LFS**;
la cuarentena, los cachés, los smoke runs y `data/module1/` quedan fuera de Git. Los datos también se
referencian por manifiesto y hash.

## Estructura del repositorio

```text
.
├── web/                           # Frontend React + Vite + TypeScript
│   ├── src/components/            # Hero, consola RAG, showcase y motivos
│   └── src/styles/                # Tokens y composición editorial
├── src/proyecto_modelos_lenguaje/ # API FastAPI, RAG, pipeline y branding
│   ├── rag/                       # Índice semántico, Qdrant y recuperación híbrida
│   └── agent/                     # Grafos LangGraph, enrutador, memoria, HITL, trazas y juez
├── bitacora/                      # Bitácoras fechadas del proyecto
├── config/                        # Fuentes, cobertura, LLM, prompts y reglas
├── data/                          # Capas medallion versionadas por Git LFS
│   ├── bronze/                    # Crudo, inmutable
│   ├── silver/                    # Texto limpio, secciones y chunks
│   ├── gold/                      # Base de conocimiento con citas
│   └── quarantine/                # Retiros con auditoría (fuera de Git)
├── docs/                          # Alcance, ficha de datos, ADRs y arquitectura
│   ├── arquitectura.json          # Fuente Archify
│   ├── arquitectura.html          # Diagrama interactivo
│   ├── diagramas/                 # Diagramas Archify del agente (JSON + HTML)
│   └── decisions/                 # ADRs
├── scripts/                       # Entradas operativas
├── specs/                         # Especificaciones, planes y tareas (001–014)
├── tests/                         # Unitarias, integración, contrato y E2E
├── .github/                       # PR/issue templates, CI y labels
├── .opencode/                     # Comandos y skill de bitácora (generador compartido)
├── .claude/                       # Skills de Claude Code y settings.json (sin coautoría)
├── AGENTS.md                      # Contexto para asistentes LLM
├── CONSTITUTION.md                # Fuente única de verdad
├── CONTRIBUTING.md                # Guía de contribución
├── Makefile                       # Interfaz de comandos
├── LICENSE                        # MIT 2026
├── README.md
├── pyproject.toml
└── uv.lock
```

## Calidad y reproducibilidad

- **Entorno reproducible**: `uv sync --frozen`; versiones fijadas en `uv.lock`.
- **Pruebas offline**: 687 pruebas unitarias, de integración y de contrato (658 Python + 29 web).
- **Verificación completa**: `make check` ejecuta Ruff, pytest, Vitest y build web; CI separa Python y web y
  revisa la autoría de los commits de cada PR (job `autoria`).
- **Auditoría visual**: `make audit` recorre 7 perfiles y 3 estados de datos con Playwright.
- **Lint**: `uv run ruff check .` sin hallazgos.
- **Integridad**: SHA-256 por artefacto; verificación de muestras del corpus activo.
- **Procedencia**: URL canónica, fecha UTC, tipo, tamaño, categoría, idioma y campaña.
- **Deduplicación**: una copia por `content_hash`; URL alternas como alias.
- **Reanudación**: checkpoints y estados por objetivo; reintentos con backoff.
- **Auditoría**: retiros con URL, hash, motivo, puntuación y fecha.
- **Configuración versionada**: `config_hash` por campaña y por ejecución de curaduría.

```bash
uv run pytest
uv run ruff check .
uv run python scripts/verify_bronze.py --campaign 2026-10-baseline --sample 50 --seed 1 --json
```

## Gobernanza y contribución

- **Mantenedor**: Jason Alejandro Castaño — GitHub [`@jasonCastano`](https://github.com/jasonCastano),
  correo `jasonale3007@gmail.com`.
- **Repositorio**: https://github.com/jasonCastano/proyecto_modelos_lenguaje
- **Rama estable**: `main`, protegida: todo cambio entra por Pull Request con al menos una aprobación del otro
  integrante y los checks `test` y `web` en verde; el autor no aprueba su propio PR.
- **Ramas**: `feat/...`, `fix/...`, `docs/...` o `chore/...`; commits con Conventional Commits.
- **Autoría**: los commits son solo de `jasonCastano` o `Robertto48`; ningún bot (Dependabot incluido) ni
  asistente de IA hace commits, PRs ni figura como coautor. Lo verifican el hook `commit-msg` y
  el job `autoria` del CI ([`CONSTITUTION.md`](CONSTITUTION.md) §4.3).
- **Especificaciones**: cada fase tiene especificación, plan y tareas en [`specs/`](specs/), gestionados con
  Spec Kit (`/speckit-specify`, `/speckit-plan`, `/speckit-tasks`, …).
- **Entregas**: cada módulo se etiqueta (`v0.1.0-modulo1`, `v0.2.0-modulo2`) sobre un commit con CI verde.
- **Plantillas**: PR e issues en [`.github/`](.github/), con checklist de constitución y pruebas.
- **Etiquetas**: declaradas en [`.github/labels.yml`](.github/labels.yml). Las dependencias se actualizan a
  mano (sin Dependabot de versiones; las alertas de seguridad siguen activas).
- **Calidad local**: [`Makefile`](Makefile), [`.pre-commit-config.yaml`](.pre-commit-config.yaml) y
  [`.editorconfig`](.editorconfig).
- **Contribución**: lee [`CONTRIBUTING.md`](CONTRIBUTING.md) y el
  [código de conducta](CODE_OF_CONDUCT.md).
- **Contexto para agentes**: [`AGENTS.md`](AGENTS.md) y [`.opencode/rules/tgrep.md`](.opencode/rules/tgrep.md).
- **Constitución**: [`CONSTITUTION.md`](CONSTITUTION.md) prevalece sobre cualquier otra práctica.

## Ética, privacidad y legalidad

- Solo se recolecta información pública, sin autenticación, muros de pago ni elusión de controles.
- Se respetan `robots.txt`, `sitemap.xml`, términos de servicio, `User-Agent`, timeout y rate limit.
- No se incorporan datos personales sensibles; los nombres y cargos corporativos públicos se citan con fines
  académicos.
- El contenido de terceros pertenece a sus fuentes y se atribuye; se atienden solicitudes de retiro.
- Las respuestas del sistema no constituyen asesoría oficial de Ingenio Manuelita.
- No se versionan claves, `.env`, cuarentena ni credenciales; bronce, plata y oro van en Git LFS.
- El uso de asistentes de IA se declara; el equipo revisa, prueba y asume la responsabilidad del código,
  prompts y afirmaciones.

## Limitaciones conocidas

- El planificador industrial (spec 025) usa **datos sintéticos**: su plan demuestra la capacidad, pero no dice nada de la operación real de Manuelita. Un piloto real requiere el ERP y los históricos de planta.
- El corpus activo es de 557 artefactos; 26.347 fueron retirados por no ser relevantes y purgados el
  2026-11-13 (`pml curate purge --run 2026-10-curation-01`): ya no se pueden restaurar.
- La purga liberó 8,93 GB; el total de datos quedó en 0,59 GB. El catálogo conserva la auditoría.
- La capa plata produjo 404 documentos canónicos y 3.810 fragmentos; 92 artefactos quedaron como alias por
  duplicados o versiones. 61 se omitieron: 35 sin texto, 10 PDF escaneados, 6 PDF cifrados y 10 sitemaps.
- Instagram y Linktree no se capturan por `robots.txt`; 30 videos de YouTube no están disponibles y 3 exigen sesión.
- La matriz de 24 ítems requiere recalibración: SECOP, NIT, precios, fichas técnicas y catálogos aún no tienen
  evidencia verificable.
- La capa oro produjo 15.211 unidades extractivas, 381 hechos, 15 entidades y 38 conflictos; 24/24 ítems
  evaluados. Los conflictos y la cobertura requieren revisión muestral antes de la evaluación final.
- La evaluación de 40 preguntas se ejecutó tres veces con DeepSeek (`docs/evaluacion_modulo1_repeticiones.md`);
  falta que ambos integrantes completen la calificación humana a ciegas (`docs/calificacion_m1/`) y el informe
  sigue en borrador.
- El umbral semántico (0,30) no abstiene fuera de corpus por sí solo; en el Módulo 2 la abstención la resuelve
  el enrutador (4/4). El híbrido no supera al semántico en Recall@10 y añade ~0,9 s de BM25 por consulta (medido el 2026-11-14 sobre Qdrant: híbrido 941 ms frente a 35 ms del semántico).
- Las repreguntas no cumplen SC-006 con la métrica estricta (3/6 y 4/6); la calificación humana a ciegas está
  pendiente (`docs/calificacion_m2/`). Las etiquetas de recuperación (18 consultas) las hizo un integrante y
  esperan la revisión cruzada del otro (T018).
- Cadena y agente superan los 10 s en el 5 % y el 9 % de las consultas (p95 10,6 s y 11,5 s).
- Ragas no instala en Python 3.14; se usa un juez propio con sus definiciones.
- Los PRs fusionados antes del 2026-11-07 no tienen aprobaciones formales en GitHub; desde entonces `main` exige
  revisión cruzada.
- Qdrant corre en modo local embebido (búsqueda exacta, una sola instancia por carpeta); el índice HNSW
  real requiere un servidor (`QDRANT_URL`), que no se ha probado en vivo.
- LangSmith requiere definir la clave en `.env`; sin ella, las trazas quedan en `turns.jsonl`.
- El gatekeeper Jev (System One, spec 022) está implementado pero **desactivado por defecto**: acelera el
  enrutador, pero su exactitud de ruta (93,2 %) queda por debajo de la del clasificador LLM (97,7 %). Si se activa,
  los mensajes enmascarados también se envían a TypeSafe (EE. UU.).
- No están implementados el *time travel* de hilos ni el despliegue.

## Documentación

- [Constitución del proyecto](CONSTITUTION.md)
- [Especificación de la plataforma web (spec 026)](specs/026-plataforma-web-manuelita/spec.md),
  [plan](specs/026-plataforma-web-manuelita/plan.md),
  [dirección visual](specs/026-plataforma-web-manuelita/design.md),
  [tareas](specs/026-plataforma-web-manuelita/tasks.md) y
  [ADR 0030](docs/decisions/0030-plataforma-web-v1.md)
- [Perfiles abiertos en la web (spec 027)](specs/027-perfiles-abiertos-web/spec.md),
  [plan](specs/027-perfiles-abiertos-web/plan.md),
  [diseño del selector](specs/027-perfiles-abiertos-web/design.md) y
  [ADR 0031](docs/decisions/0031-perfiles-abiertos-web.md)
- [Video pitch con MAGI-2 (spec 028)](specs/028-video-pitch-magi2/spec.md),
  [plan](specs/028-video-pitch-magi2/plan.md),
  [runbook de producción](video/pitch/RUNBOOK.md) y
  [ADR 0032](docs/decisions/0032-video-pitch-magi2.md)
- [Pitch v2 sincronizado (spec 029)](specs/029-pitch-escenas-sincronizadas/spec.md),
  [plan](specs/029-pitch-escenas-sincronizadas/plan.md) y
  [ADR 0033](docs/decisions/0033-pitch-v2-sincronia.md)
- [Ficha de datos del corpus](docs/data_card.md)
- [Alcance del Q&A y banco de 40 preguntas](docs/alcance.md)
- [Especificación del bronce](specs/001-bronze-web-scraping/spec.md)
- [Plan del bronce](specs/001-bronze-web-scraping/plan.md)
- [Especificación de curaduría](specs/002-manuelita-relevance-filter/spec.md)
- [Plan de curaduría](specs/002-manuelita-relevance-filter/plan.md)
- [Especificación de la capa plata](specs/003-silver-medallion-layer/spec.md)
- [Plan de la capa plata](specs/003-silver-medallion-layer/plan.md)
- [Guía de validación de la capa plata](specs/003-silver-medallion-layer/quickstart.md)
- [Decisión de arquitectura de la capa plata](docs/decisions/0003-silver-layer.md)
- [Especificación de la capa oro](specs/004-gold-medallion-layer/spec.md)
- [Plan de la capa oro](specs/004-gold-medallion-layer/plan.md)
- [Guía de validación de la capa oro](specs/004-gold-medallion-layer/quickstart.md)
- [Decisión de arquitectura de la capa oro](docs/decisions/0004-gold-layer.md)
- [Especificación de la entrada canónica de scraping](specs/005-scrape-empresa-entrypoint/spec.md)
- [Plan de la entrada canónica de scraping](specs/005-scrape-empresa-entrypoint/plan.md)
- [Guía de validación de la entrada canónica](specs/005-scrape-empresa-entrypoint/quickstart.md)
- [Decisión de arquitectura de la entrada canónica](docs/decisions/0005-scrape-entrypoint.md)
- [Especificación de tareas LangChain](specs/007-langchain-qa-tasks/spec.md)
- [Plan de tareas LangChain](specs/007-langchain-qa-tasks/plan.md)
- [Tareas de LangChain](specs/007-langchain-qa-tasks/tasks.md)
- [Guía de validación de tareas LangChain](specs/007-langchain-qa-tasks/quickstart.md)
- [Especificación de la app Streamlit](specs/008-streamlit-qa-app/spec.md)
- [Plan de la app Streamlit](specs/008-streamlit-qa-app/plan.md)
- [Tareas de la app Streamlit](specs/008-streamlit-qa-app/tasks.md)
- [Guía de validación de la app Streamlit](specs/008-streamlit-qa-app/quickstart.md)
- [Decisión de arquitectura de la app Streamlit](docs/decisions/0009-streamlit-app.md)
- [Especificación de identidad visual](specs/009-manuelita-visual-identity/spec.md)
- [Decisión de arquitectura de identidad visual](docs/decisions/0010-brand-identity.md)
- [Especificación del panel de Métricas](specs/010-metrics-panel-layout/spec.md)
- [Plan del panel de Métricas](specs/010-metrics-panel-layout/plan.md)
- [Tareas del panel de Métricas](specs/010-metrics-panel-layout/tasks.md)
- [Guía de validación del panel de Métricas](specs/010-metrics-panel-layout/quickstart.md)
- [Especificación del proveedor DeepSeek](specs/011-deepseek-api-model/spec.md)
- [Especificación del frontend Manuelita](specs/012-manuelita-rag-showcase/spec.md)
- [Plan del frontend Manuelita](specs/012-manuelita-rag-showcase/plan.md)
- [Tareas del frontend Manuelita](specs/012-manuelita-rag-showcase/tasks.md)
- [Guía de validación del frontend Manuelita](specs/012-manuelita-rag-showcase/quickstart.md)
- [Decisión de arquitectura del frontend web](docs/decisions/0013-web-frontend.md)
- [Decisión de arquitectura del proveedor DeepSeek](docs/decisions/0012-deepseek-api.md)
- [Especificación de la recuperación semántica (Módulo 2)](specs/013-semantic-rag-chatbot/spec.md)
- [Plan de la recuperación semántica](specs/013-semantic-rag-chatbot/plan.md)
- [Guía de validación de la recuperación semántica](specs/013-semantic-rag-chatbot/quickstart.md)
- [Decisión de arquitectura del RAG semántico](docs/decisions/0014-semantic-rag.md)
- [Especificación de memoria, enrutador y agente (Módulo 2)](specs/014-rag-agent-memory-router/spec.md)
- [Plan de memoria, enrutador y agente](specs/014-rag-agent-memory-router/plan.md)
- [Tareas de memoria, enrutador y agente](specs/014-rag-agent-memory-router/tasks.md)
- [Contrato de la API de conversación](specs/014-rag-agent-memory-router/contracts/chat-api.md)
- [Decisión de alcance del Módulo 2](docs/decisions/0015-module2-scope.md)
- [Decisión de arquitectura del agente RAG con LangGraph](docs/decisions/0016-rag-agent-langgraph.md)
- [Decisión de autoría de commits](docs/decisions/0017-autoria-commits.md)
- [Decisión: Qdrant, memoria de perfil, ruta mixta y streaming](docs/decisions/0018-qdrant-y-rubrica-modulo2.md)
- [Decisión: blindaje con el modelo real](docs/decisions/0019-blindaje-modelo-real.md) ·
  [especificación 015](specs/015-rag-injection-shield-real/spec.md)
- [Decisión: voz con Phonon](docs/decisions/0020-voz-phonon.md) ·
  [especificación 016](specs/016-agent-voice-tts/spec.md)
- [Decisión: avatar local](docs/decisions/0021-avatar-local.md) ·
  [especificación 017](specs/017-avatar-lipsync/spec.md)
- [Decisión: Valer-IA Caña](docs/decisions/0022-valeria-asistente.md) ·
  [especificación 018](specs/018-valeria-assistant/spec.md)
- [Decisión: atención de call center](docs/decisions/0023-atencion-call-center.md) ·
  [especificación 019](specs/019-callcenter-skills/spec.md)
- [Decisión: conversación guiada](docs/decisions/0024-conversacion-guiada.md) ·
  [especificación 020](specs/020-natural-conversation/spec.md)
- [Decisión: entrega por frases](docs/decisions/0025-entrega-por-frases.md) ·
  [especificación 021](specs/021-sentence-streaming/spec.md)
- [Decisión: gatekeeper System One (Jev)](docs/decisions/0026-jev-gatekeeper.md) ·
  [especificación 022](specs/022-jev-router-gate/spec.md)
- [Decisión: WhatsApp con OpenClaw y plugin puente](docs/decisions/0028-openclaw-whatsapp-puente.md) ·
  [especificación 024](specs/024-module3-openclaw-whatsapp/spec.md)
- [Rúbrica de sustentación del Módulo 3: cumplimiento y guion](docs/rubrica_modulo3.md)
- [Guía de despliegue (PC servidor, OpenClaw y WhatsApp)](docs/despliegue.md)
- [Manual de uso por WhatsApp para invitados](docs/manual_whatsapp.md)
- [Catálogo de las 26 herramientas](docs/herramientas.md) ·
  [evaluación de herramientas](docs/evaluacion_herramientas.md)
- [Rúbrica de sustentación del Módulo 2: cumplimiento y guion](docs/rubrica_modulo2.md)
- [Política de memoria y privacidad](docs/memoria.md)
- [Informe del Módulo 2](docs/informe_modulo2.md)
- [Informe del Módulo 1 (borrador)](docs/informe_modulo1.md)
- [Guion de demo 12+3](docs/demo.md)
- [Evaluación del Módulo 2 (recuperación, enrutador, cadena vs. agente)](docs/evaluacion_modulo2.md)
- [Evaluación del blindaje con el modelo real](docs/evaluacion_blindaje.md)
- [Evaluación de la atención de Valer-IA](docs/evaluacion_atencion.md)
- [Evaluación de la conversación guiada](docs/evaluacion_conversacion.md)
- [Evaluación del gatekeeper System One (Jev)](docs/evaluacion_jev.md)
- [Evaluación del agente de planificación industrial](docs/evaluacion_planificacion.md) y [del optimizador frente al óptimo de referencia](docs/evaluacion_planificacion_directa.md)
- [Evaluación de los perfiles de la plataforma](docs/evaluacion_perfiles.md)
- [Ideas de negocio con IA (idea 7: producto final)](docs/alucinaciones/ideas_negocio_ia_manuelita.md)
- [Evaluación del Módulo 1 (40 preguntas)](docs/evaluacion_modulo1.md)
- [Calificación humana a ciegas: Módulo 1](docs/calificacion_m1/INSTRUCCIONES.md) y
  [Módulo 2](docs/calificacion_m2/INSTRUCCIONES.md)
- [Revisión del PR #34](docs/revision_pr34.md)
- [Prompt log](docs/prompt_log.md)
- [Arquitectura interactiva (Archify)](docs/arquitectura.html)
- [Decisión de estandarización y arquitectura viva](docs/decisions/0011-project-standard.md)
- [Índice de documentación](docs/README.md)
- [Decisión de arquitectura del modelo Ollama (histórica; reemplazada por DeepSeek)](docs/decisions/0006-ollama-llm.md)
- [Verificación de canales oficiales](docs/fuentes_oficiales.md)
- [Bitácoras del proyecto](bitacora/)
- [Guía de validación del bronce](specs/001-bronze-web-scraping/quickstart.md)

## Roadmap

### Fase 1 — Módulo 1: ingesta y base semántica (30 %)

- [x] Pipeline bronce y catálogo de procedencia.
- [x] Curación de relevancia y cuarentena auditada.
- [x] Capas silver/gold y chunks.
- [x] Tareas LangChain: Resumen, FAQ y Q&A.
- [x] Experiencia web React + FastAPI con consola RAG y showcase del Módulo 1.
- [x] Auditoría visual de Métricas y gobernanza del repositorio.
- [x] CI verde y Pull Requests fusionados.
- [x] Evaluador de 40 preguntas (`module1_eval`), borrador del informe y guion de demo.
- [ ] Ejecución real de las 40 preguntas (zero-shot vs. prompt final) con calificación humana.
- [ ] Informe con resultados y demo 12+3 ensayada.
- [ ] Tag `v0.1.0-modulo1`.

### Fase 2 — Módulo 2: agente con memoria y enrutador (30 %)

- [x] Embeddings multilingües (`multilingual-e5-small`) e índice reconstruible con manifiesto (spec 013).
- [x] Recuperación híbrida semántica + léxica con traza en API e interfaz.
- [x] Conjunto de 44 consultas etiquetadas por ruta (18 con etiqueta de recuperación) y Recall@10,
  nDCG@10 y MRR frente al BM25 del Módulo 1, también sobre Qdrant.
- [x] Memoria multi-turno por `thread_id` con checkpointer persistente.
- [x] Enrutador directo / documental / estructurado / fuera de alcance con 97 % de acierto (35/36).
- [x] RAG Chain vs. RAG Agent comparados en calidad, latencia y llamadas.
- [x] Blindaje contra inyección indirecta y Human-in-the-Loop.
- [x] Juez con definiciones de Ragas (Ragas no instala en Python 3.14), LangSmith opcional, informe y demo.
- [ ] Repreguntas ≥ 80 % (SC-006) con calificación humana y fidelidad del juez repetida.
- [x] Tag `v0.2.0-modulo2`.
- [x] Rúbrica de sustentación: Qdrant, perfil en el Store, ruta mixta, streaming SSE y trazas (PR #57).
- [ ] Ensayo de la sustentación del 14 de noviembre con los cinco casos en vivo.
- [x] Opcional: gatekeeper Jev (System One), spec 022, desactivado por defecto.
- [ ] Opcionales: Qdrant con servidor HNSW y *time travel* de hilos.

### Fase 3 — Módulo 3: productización y despliegue (40 %)

Specs 024 a 028; sustentación el sábado 28 de noviembre de 2026 ([guion](docs/rubrica_modulo3.md)).

- [x] Catálogo único de 26 herramientas tipadas (20 de atención + 6 de planificación), plan visible en la traza y `GET /api/tools`.
- [x] Puente OpenClaw → backend (`valeria-bridge`, `/api/channels/*`), HITL, seudónimos y bitácora.
- [x] Conversación natural sin comandos, notas de voz es/en, planificador por contexto, MCP de 15 herramientas,
  SIM dedicada con modo cerrado/abierto y operación sin Docker (spec 028, ADR 0037).
- [x] Configuración del gateway, workspace, skill y servidor MCP propio versionados sin secretos.
- [x] `pml corpus rebuild`, 30 consultas de evaluación y proyección t-SNE (código).
- [x] Guía de despliegue, manual para invitados, ADR 0028 y guion ES/EN.
- [ ] Instalar OpenClaw en el PC servidor, vincular WhatsApp y probar con teléfonos reales.
- [ ] Qdrant servidor, evaluación del retrieval y t-SNE sobre el índice desplegado.
- [ ] `openclaw security audit` en verde, blindaje por el canal y prueba de carga.
- [x] Plataforma de agentes por perfil y planificador industrial sobre datos sintéticos (spec 025, ADR 0029),
  con diagramas Archify actualizados.
- [x] Plataforma web en cuatro áreas con consola de planificación y evidencia técnica (spec 026, ADR 0030).
- [x] Perfiles abiertos en la web, incluido el planificador (spec 027, ADR 0031).
- [ ] Prueba técnica de voz con la SIM vinculada y verificación de la planificación por WhatsApp; aprobar la
  constitución 2.10.0 (canal abierto a cualquier número con límites, spec 031; cuentas de WhatsApp
  identificadas solo por ID, spec 033 y ADR 0039).
- [ ] Ensayo cronometrado y tag `v3.0.0`.

## Créditos

**Autores**

- Jason Alejandro Castaño — datos, pipeline y reproducibilidad.
- Roberto José Guerrero — LLM, prompts y aplicación.

**Curso**

- Técnicas Avanzadas de IA aplicadas en Modelos de Lenguaje.
- Maestría en IA y Ciencia de Datos, Universidad Autónoma de Occidente, 2026-2S.
- Docente: Jan Polanco Velasco.

**Modelos de terceros**

- Voz: [Phonon](https://huggingface.co/gradium/phonon-40m-es) de Gradium (`phonon-40m-es`), modelo y voces bajo
  **CC BY-NC 4.0** (uso académico, no comercial); motor `ptts` bajo MIT/Apache-2.0.

**Fuentes**

- Ingenio Manuelita S.A. y su sitio oficial.
- Medios, gremios y portales públicos citados en el catálogo.

## Licencia

Este proyecto se distribuye bajo la **Licencia MIT**. Consulta [LICENSE](LICENSE).

Copyright © 2026 Jason Alejandro Castaño y Roberto José Guerrero.

El contenido recolectado pertenece a sus respectivas fuentes y se usa con fines académicos.

## Cómo citar

```bibtex
@misc{castano_guerrero_2026_manuelita_rag,
  title  = {RAG Ingenio Manuelita: sistema de preguntas y respuestas},
  author = {Castaño, Jason Alejandro and Guerrero, Roberto José},
  year   = {2026},
  url    = {https://github.com/jasonCastano/proyecto_modelos_lenguaje}
}
```
