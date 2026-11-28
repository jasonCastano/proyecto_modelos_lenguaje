# Research: Elevator pitch de Valer-IA (spec 040)

Fecha: 2026-11-28. Fuentes: la skill `elevator-pitch-techniques`, `README.md`, `CONSTITUTION.md` §7,
`docs/rubrica_modulo3.md` (pitch de 7 min y división por integrante), `video/pitch/transcripcion.md` y un recorrido
del código de la web (`web/src`) para las etiquetas exactas.

## R1. Formato: guion TOML bilingüe con validador

- **Decisión**: una sola fuente, `docs/elevator-pitch/guion.toml`, con cada bloque en los dos idiomas, más
  `pml pitch live-validate` y `live-render` (contratos en `contracts/`).
- **Por qué**:
  - es el patrón ya aprobado del video pitch (`video/pitch/guion.toml` + `pml pitch validate`);
  - tener los dos idiomas en el mismo bloque garantiza la paridad (US2);
  - la duración, las rutas, las cifras y las declaraciones se pueden comprobar en el CI y no dependen de la
    memoria de quien edita.
- **Descartadas**:
  - dos Markdown escritos a mano: se desalinean al primer cambio y no se pueden validar;
  - extender `pitch.py`: ese módulo maneja planos, voz e IA de video (1.627 líneas); el pitch en vivo no comparte
    nada de eso salvo el grupo de órdenes.

## R2. Reparto entre Jason y Roberto

- **Decisión**: se sigue la constitución §7 y `docs/rubrica_modulo3.md` §3.
  - **Roberto** (LLM y aplicación) cuenta la historia (gancho, problema, promesa, cierre) y explica el agente: el
    enrutador y las citas validadas.
  - **Jason** (datos y pipeline) explica cómo se construyó la base (capas bronce, plata y oro, la búsqueda
    semántica) y el optimizador de planificación.
  - Quien no habla maneja la pantalla, así que la persona que explica una pantalla no es la que hace clic en ella.
  - Se alternan 4 veces en 2 minutos, en tramos de 14 a 35 s, para que suene a conversación.
  - Cada cambio de voz es una frase puente que pasa la palabra («Jason, ¿de dónde sale esa respuesta?»).
- **Por qué**: cada uno habla de lo que construyó y puede defenderlo en las preguntas (principio VIII). Es el mismo
  reparto que el jurado ya vio en el Módulo 3, sin contradecirlo.
- **Descartadas**:
  - uno narra todo y el otro solo maneja la pantalla: suena a monólogo y deja a uno sin voz;
  - alternar frase por frase: obliga a memorizar y se pierde el ritmo.

## R3. Marco, gancho y momento S.T.A.R.

- **Marco**: Strategic Narrative (Raskin) con la tensión de Sparkline (Duarte).
  - El cambio: la información de una empresa grande está dispersa y los chatbots genéricos inventan.
  - Lo que está en juego: un cliente o un proveedor decide con un dato falso o desactualizado.
  - La promesa: preguntar y recibir la respuesta con su fuente.
  - Los regalos: los perfiles, las fuentes, el planificador y WhatsApp.
  - La prueba: la demo en vivo y las evaluaciones.
- **Gancho**: tipo **Contrast**, sin empezar por el equipo. La idea: información pública acumulada desde 1864, y aun así un
  cliente no encuentra en un minuto qué certificaciones tiene el azúcar que compra.
- **Momento S.T.A.R.**: la pregunta se escribe en vivo y la respuesta aparece con la fuente de cada dato.
  - Con `?vista=tecnica` se ve además la ruta que eligió el agente y el tiempo.
  - Lo que se ve es exactamente lo que se acaba de prometer: «cada dato, con su fuente».
- **Descartadas**:
  - Golden Circle: el «porqué» de un proyecto académico es débil frente al problema del cliente;
  - una estadística como gancho: las cifras fuertes del proyecto son técnicas y no enganchan en los primeros 8 s.

## R4. Ritmo y duración

- **Decisión**: 125 palabras por minuto en español y 135 en inglés.
  - El inglés usa menos sílabas por palabra y la skill sugiere ~120 para un tono conversacional.
  - Las pausas se marcan: `/` vale 0,5 s y `//` vale 1 s.
  - Los segundos de demo sin voz van en `demo_s`.
- Con unos 8 s de pausas y 6 s de demo, 2 minutos dejan unas **220–230 palabras** en español y **235–245** en
  inglés.
- El rango aceptado es de 105 a 120 s (US1). Ensayar por debajo de 1:45 suele indicar que se habla demasiado
  rápido.

## R5. Recorrido por la web (storyboard)

Etiquetas verificadas en `web/src` (2026-11-28). Duración aproximada de cada bloque:

| # | Bloque | Duración | Habla | Pantalla | Acción de quien maneja |
|--:|---|---|---|---|---|
| 1 | gancho | 0:00–0:12 | Roberto | `/` hero | La entrada abierta en el hero, «Agentes de IA para consultar a Manuelita». El video se salta antes con «Saltar el video» |
| 2 | problema-promesa | 0:12–0:30 | Roberto | `/` | Bajar hasta «Cada dato, con su fuente.» y «Garantías de cada respuesta» |
| 3 | demo-fuentes (S.T.A.R.) | 0:30–0:52 | Jason | `/agente?vista=tecnica` | Elegir «Cliente B2B», escribir la pregunta en «Tu mensaje», «Enviar» y señalar «Fuentes del turno» |
| 4 | datos | 0:52–1:10 | Jason | `/agente` (fuentes abiertas) | Abrir una fuente [U1] |
| 5 | agente | 1:10–1:27 | Roberto | `/evidencia` | Catálogo «26 herramientas» y «Evaluaciones publicadas» |
| 6 | planificacion | 1:27–1:47 | Jason | `/planificacion` | «Caña disponible» en −15, «Comparar con el plan base», señalar «Datos sintéticos de demostración» |
| 7 | cierre | 1:47–2:00 | Roberto | `/whatsapp` | Mostrar el QR y «Hola, Valer-IA» |

- Cuatro cambios de voz. Cubre `/`, `/agente` con pregunta y `/planificacion`, como pide FR-004.
- Los bloques 4 y 5 se pueden recortar (FR-013): quedan 1:25 sin romper la historia.
- El video de la entrada no se reproduce durante el pitch, para no duplicar la narración.

## R6. Palabras de moda prohibidas (FR-008)

- **Español**: revolucionario, disruptivo, potenciar, sinergia, innovador, de vanguardia, transformar el juego,
  solución integral, empoderar.
- **Inglés**: revolutionary, disruptive, empower, synergy, game-changer, cutting-edge, next-generation,
  best-in-class, leverage.
- Se comparan sin distinguir mayúsculas y por raíz (`revolucion`, `disrupt`, `empower`, `potenci`, `sinergi`,
  `synerg`).

## R7. Modo de la demo y preguntas probadas

- **Cómo se elige el modo**: no hay selector en `/agente`.
  - Sin `DEEPSEEK_API_KEY`, la web pasa sola a modo demostración y muestra «Modo demostración: respuestas
    guionadas» (`App.tsx:63`).
  - El modelo de demo responde de forma extractiva sobre el índice de prueba `tests/fixtures/rag/index`, con
    citas [U#].
- **Pregunta del bloque 3**:
  - **Modo real** (con clave y red, preferido): «Compro azúcar para mi empresa, ¿qué certificaciones tienen?».
    Es la pregunta ya ensayada en la §7.2 de la rúbrica del Módulo 3.
  - **Modo demostración** (plan B): «¿Qué es la certificación BONSUCRO?», que tiene una unidad esperada en
    `tests/fixtures/rag/module3_queries.jsonl`.
  - Las dos se prueban antes de cada presentación (FR-014). El guion registra la del modo usado.
- **Planificación**: `/planificacion` calcula con el optimizador (programación lineal, HiGHS) sin modelo ni clave.
  Funciona igual en los dos modos.
- **Voz y avatar**: dependen de Phonon en el servidor. No se usan en el pitch: el sonido compite con los
  presentadores y es un punto de falla. Quedan para las preguntas.

## R8. Tecnicismos elegidos (FR-006: de 2 a 4)

| Bloque | Tecnicismo | Explicación simple |
|---|---|---|
| datos (Jason) | Arquitectura medallion: bronce, plata y oro, con 557 fuentes activas | «Guardamos el original intacto, lo limpiamos y lo convertimos en fichas que conservan su cita» |
| demo-fuentes (Jason) | Búsqueda semántica con embeddings y una base vectorial | «Busca por significado y no por palabra exacta; con eso el acierto casi se duplicó» (sin decir la cifra en voz: redondeada no coincidiría con la fuente; la tarjeta trae 0,371 → 0,686) |
| agente (Roberto) | Enrutador y citas validadas; respuesta «sin evidencia» | «Antes de responder decide qué camino tomar; si una cita no está en la evidencia, no sale» |
| planificacion (Jason) | Programación lineal | «Las cifras no las escribe el modelo: las calcula un optimizador» |

**Cifras y su fuente** (FR-009):

- 557 fuentes activas y 15.211 unidades: `README.md` («Cifras actuales»);
- Recall@10 de 0,371 a 0,686 (solo en la tarjeta y en las preguntas): `docs/evaluacion_modulo2.md`;
- 26 herramientas: `README.md`;
- 1864: año permitido.

No se usa la exactitud de herramientas: `/evidencia` muestra 88,4 % (`config/evaluations.toml`) y
`docs/evaluacion_herramientas.md` da 90,7 %. El jurado vería dos cifras distintas.

## R9. Recomendación de duración (FR-011, US3)

- **Decisión**: mantener **2 minutos** como versión principal; no alargar el elevator pitch.
- **Por qué no más**:
  - el proyecto tiene material para 10 minutos, pero la skill pide máximo 3 ideas, y alargar diluye el momento
    S.T.A.R.;
  - para contexto largo ya existe el pitch de 7 minutos con demo en WhatsApp (`docs/rubrica_modulo3.md` §7.2).
    Es la «versión extendida» y se referencia, no se duplica.
- **Por qué no menos como principal**: en menos de 2 minutos no caben a la vez la demo en vivo y la planificación,
  que son lo que distingue al proyecto.
- **Versiones cortas que se entregan**:
  - **60 s** (bloques 1, 2, 3, 6 y 7, sin tecnicismos largos): para un jurado con poco tiempo o una feria;
  - **10 s** (una frase de Roberto): para el pasillo o «¿y ustedes qué hacen?».
- **Una sola persona**: la versión de 60 s la puede dar uno solo, manejando su propia pantalla.

## R10. Versión en inglés

- Es una adaptación, no una traducción: frases cortas y verbos activos. Mismos bloques, cifras y pantallas.
- Las cifras se dicen al estilo inglés («five hundred fifty-seven», «0.69»). El validador compara solo los
  dígitos.
- **La web en inglés** es la spec 039 (en curso, otra rama).
  - Si está fusionada, la acción indica abrir con `?lang=en` (parámetro que ya usa `router.ts` en esa rama).
  - Si no, se presenta sobre la web en español con una nota para los presentadores.
  - La pregunta del bloque 3 se escribe en inglés; Valer-IA responde en el idioma del visitante (README,
    «Conversación natural guiada»).

## R11. Rama y worktree

- La spec 039 se está implementando en `D:\proyecto_modelos_lenguaje` con cambios sin commit.
- Esta feature vive en `D:\proyecto_modelos_lenguaje-034`, en la rama `040-elevator-pitch-valeria`, desde
  `origin/main` (`cdda51d`).
- Sin dependencias de código con la 033. El único punto de contacto es la nota sobre `?lang=en`.
