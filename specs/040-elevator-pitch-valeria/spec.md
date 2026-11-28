# Feature Specification: Elevator pitch de Valer-IA a dos voces, sobre la web

**Feature Branch**: `040-elevator-pitch-valeria`
**Created**: 2026-11-28
**Status**: Draft
**Input**: User description: "usa la skill /elevator-pitch-techniques y crea un elevator pitch en español y en
ingles de todo lo que consiste este proyecto y la aplicación de Valer-IA. La duración de le elevator pitch que sea
de máximo 2 minutos y recomiéndame si se puede reducir o alargar dependiendo la información del proyecto y de la
aplicación de Valer-IA. El elevator pitch se debe exponer a medida y a la par que se explora la aplicación web de
Valer-IA. El elevator pitch se dirá entre dos personas, Jason y Roberto, escoge quien dirá que parte y como. En el
elevator pitch también se debe contar uno que otro tecnicismo sobre la creación y funcionamiento del chatbot de
Valer-IA"

## Contexto

El proyecto ya tiene un **video pitch** de 60 s que abre la web (specs 028 y 029). Ese video lo narra la
presentadora sintética. Lo que falta es el pitch **en vivo**: Jason Alejandro Castaño y Roberto José Guerrero
presentan el proyecto en persona (sustentación, ferias, reuniones) mientras recorren la aplicación web de
Valer-IA en una pantalla.

El pitch se escribe con la skill `elevator-pitch-techniques`:

- marco principal **Strategic Narrative** (Raskin): el cambio en el mundo, lo que está en juego, la promesa y la
  prueba, sin empezar hablando del equipo;
- tensión **Sparkline** (Duarte): «lo que es» (información dispersa, asistentes que inventan) frente a «lo que
  podría ser» (respuestas con fuente, planificación en segundos);
- un **momento S.T.A.R.**: una demostración en vivo que la audiencia recuerde;
- ritmo conversacional (~120 palabras por minuto), pausas antes y después de las ideas clave y un cierre que
  invite a seguir la conversación.

El proyecto es amplio: datos de 557 fuentes activas en una arquitectura medallion, RAG híbrido, agente con
memoria y enrutador, cinco perfiles, planificación industrial con datos sintéticos, voz, dictado, avatar, WhatsApp
y panel de evidencia. Dos minutos no alcanzan para todo; el pitch elige y la recomendación de duración explica qué
queda fuera y por qué.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Pitch de 2 minutos en español, sincronizado con la web (Priority: P1)

Jason y Roberto presentan Valer-IA en español ante un jurado o un público. Mientras uno habla, el otro recorre la
aplicación web, y cada frase coincide con lo que está en pantalla: la entrada cuando se plantea el problema, el
agente respondiendo con fuentes cuando se habla de confianza, la consola de planificación cuando se habla de la
operación, el panel de evidencia cuando se habla de cómo se construyó.

**Why this priority**: es el uso principal. Sin el guion en español sincronizado con la web no hay pitch que
ensayar ni presentar.

**Independent Test**: dos personas leen el guion en voz alta, cronometradas, siguiendo sus indicaciones de
pantalla sobre la web en modo demostración. Terminan en 2 minutos o menos, sin pantallas vacías ni esperas, y una
persona que no conoce el proyecto puede decir después qué hace Valer-IA y por qué confiar en ella.

**Acceptance Scenarios**:

1. **Given** el guion en español, **When** se lee a ritmo conversacional con sus pausas, **Then** dura entre
   1:45 y 2:00.
2. **Given** cada bloque del guion, **When** se revisa, **Then** indica quién habla, quién maneja la pantalla, qué
   pantalla de la web se muestra y qué acción se hace en ella (clic, pregunta escrita, desplazamiento), con su
   marca de tiempo.
3. **Given** el recorrido por la web, **When** se sigue el guion, **Then** cada pantalla mencionada existe en la
   aplicación y la acción indicada produce lo que la frase describe.
4. **Given** el guion, **When** se revisa el contenido, **Then** incluye al menos dos tecnicismos sobre cómo se
   creó y cómo funciona el chatbot, cada uno explicado en una frase que entendería alguien sin formación técnica.
5. **Given** el cierre, **When** termina el pitch, **Then** deja una invitación concreta a seguir la conversación
   (por ejemplo, probar a Valer-IA por WhatsApp o hacerle una pregunta en vivo).

---

### User Story 2 - El mismo pitch en inglés (Priority: P2)

Jason y Roberto presentan el mismo pitch ante un público que no habla español. La versión en inglés dice lo mismo
con frases naturales en inglés (no una traducción palabra por palabra), con la misma estructura, los mismos
cambios de voz y las mismas indicaciones de pantalla.

**Why this priority**: amplía la audiencia, pero depende de que el guion en español esté cerrado.

**Independent Test**: se lee la versión en inglés en voz alta, cronometrada, sobre la web. Dura 2 minutos o menos
y cada bloque corresponde a su bloque en español.

**Acceptance Scenarios**:

1. **Given** la versión en inglés, **When** se compara con la española, **Then** tiene los mismos bloques, en el
   mismo orden, con el mismo reparto de voces y las mismas pantallas.
2. **Given** la versión en inglés, **When** se lee a ritmo conversacional, **Then** dura entre 1:45 y 2:00.
3. **Given** que la web tenga versión en inglés, **When** se presenta en inglés, **Then** el guion indica mostrar
   la web en inglés; si no la tiene, indica mostrarla en español y lo dice en una nota para los presentadores.
4. **Given** una pregunta escrita en la demostración en vivo, **When** se presenta en inglés, **Then** el guion
   trae la pregunta en inglés y Valer-IA responde en el idioma del visitante.

---

### User Story 3 - Recomendación de duración y versiones alternativas (Priority: P2)

Antes de ensayar, el equipo quiere saber si 2 minutos es la duración correcta para todo lo que tiene el proyecto,
o si conviene una versión más corta o más larga según el contexto (pasillo, jurado, demo extendida).

**Why this priority**: el integrante lo pidió de forma explícita y orienta cómo se usa el pitch.

**Independent Test**: se lee la recomendación y se puede decidir, sin más información, qué versión usar en cada
contexto y qué contenido queda fuera de cada una.

**Acceptance Scenarios**:

1. **Given** la recomendación, **When** se lee, **Then** dice si el contenido del proyecto justifica reducir,
   mantener o alargar los 2 minutos, con razones basadas en lo que tiene el proyecto y la aplicación.
2. **Given** la recomendación, **When** propone una versión más corta, **Then** la entrega escrita (por ejemplo,
   una frase de 10 s y una versión de 60 s) en español e inglés, y dice qué bloques del guion de 2 minutos
   conserva.
3. **Given** la recomendación, **When** propone una versión más larga, **Then** dice para qué contexto, qué
   añadiría y qué riesgo trae (perder la atención, alargar la demo en vivo).

---

### User Story 4 - Ensayar con apoyo (Priority: P3)

Jason y Roberto ensayan con tarjetas de apoyo por bloque (ideas clave, no el texto completo), una lista de
verificación de la demostración y respuestas preparadas a las preguntas más probables.

**Why this priority**: mejora la presentación, pero el pitch funciona sin estas ayudas.

**Independent Test**: un presentador puede dar su parte usando solo su tarjeta, sin leer el guion completo.

**Acceptance Scenarios**:

1. **Given** las tarjetas, **When** un presentador las usa, **Then** cada una tiene como máximo tres ideas clave
   por bloque y la acción de pantalla que le corresponde.
2. **Given** la lista de verificación previa, **When** se revisa antes de presentar, **Then** cubre lo necesario
   para que la demo no falle: la web abierta en la pantalla de inicio, el modo demostración disponible, las
   preguntas de la demo probadas y un plan B si falla la red o el modelo.
3. **Given** las preguntas probables del público, **When** se revisan, **Then** hay al menos cinco con su
   respuesta breve y quién la contesta.

---

### Edge Cases

- **La demo en vivo falla** (sin red, el modelo tarda o no responde): el guion indica usar el modo demostración
  de la web, que responde sin red, y el presentador sigue hablando sin esperar la respuesta.
- **El pitch se pasa de tiempo** al ensayar: el guion marca qué bloque se puede recortar sin romper la historia.
- **El público ya vio el video pitch de la entrada**: el guion no repite sus frases; parte del video o lo salta.
- **El público no es técnico**: cada tecnicismo va seguido de su explicación en palabras simples; si el público
  es técnico, la tarjeta trae un dato de profundidad opcional.
- **Una cifra cambia** antes de presentar (fuentes, pruebas, acierto del enrutador): el guion indica de dónde sale
  cada cifra para actualizarla.
- **La web en inglés aún no existe** al presentar en inglés: se muestra la web en español y se avisa al público.
- **Uno de los dos presentadores no está**: la recomendación indica cómo darlo una sola persona.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El pitch DEBE durar como máximo 2 minutos en cada idioma, leído a ritmo conversacional
  (~120–130 palabras por minuto) con sus pausas. El guion DEBE indicar el conteo de palabras y la duración
  estimada de cada bloque y del total.
- **FR-002**: El pitch DEBE existir en español y en inglés, con los mismos bloques, el mismo orden, el mismo
  reparto de voces y las mismas pantallas. La versión en inglés DEBE sonar natural al decirla, no traducida.
- **FR-003**: El pitch DEBE dividirse en bloques. Cada bloque DEBE indicar: marca de tiempo, quién habla, quién
  maneja la pantalla, la pantalla de la web y la acción en ella, el texto hablado y las pausas o énfasis.
- **FR-004**: El pitch DEBE recorrer la aplicación web mientras se habla. Cada pantalla de la web que se muestre
  DEBE corresponder a lo que se dice en ese momento, y el recorrido DEBE cubrir como mínimo la entrada, el agente
  respondiendo con fuentes y la consola de planificación.
- **FR-005**: El pitch DEBE repartirse entre Jason y Roberto con roles definidos y cambios de voz explícitos
  («pase» de una persona a la otra). Quien no habla DEBE manejar la pantalla. El guion DEBE explicar por qué se
  eligió ese reparto.
- **FR-006**: El pitch DEBE incluir al menos dos y como máximo cuatro tecnicismos sobre la creación y el
  funcionamiento del chatbot (por ejemplo: arquitectura de datos por capas, búsqueda semántica e híbrida, citas
  validadas y respuesta «sin evidencia», enrutador del agente, voz local). Cada tecnicismo DEBE ir con una
  explicación en lenguaje simple en la misma frase o la siguiente.
- **FR-007**: El pitch DEBE seguir la skill `elevator-pitch-techniques`: un gancho en los primeros 8 segundos, que
  no empiece hablando del equipo; un marco declarado; un momento S.T.A.R.; el visitante o cliente como héroe y
  Valer-IA como guía; y un cierre con una invitación concreta. El guion DEBE indicar qué marco y qué tipo de
  gancho usa.
- **FR-008**: El guion DEBE evitar los 14 errores comunes de la skill. En particular, NO DEBE usar palabras de moda
  vacías («revolucionario», «disruptivo», «potenciar», «sinergia»).
- **FR-009**: Toda cifra o afirmación sobre el proyecto DEBE ser verificable en el repositorio (README, documentos
  de evaluación, specs). El guion DEBE indicar la fuente de cada cifra.
- **FR-010**: El pitch DEBE respetar la constitución:
  - decir que la planificación industrial usa **datos sintéticos**;
  - no presentar a Valer-IA como canal oficial de Manuelita;
  - declarar que Valer-IA es una asistente con IA de un proyecto académico;
  - no prometer precios, cifras reales de la operación ni capacidades que la aplicación no tiene.
- **FR-011**: El entregable DEBE incluir una recomendación de duración: si conviene reducir, mantener o alargar
  los 2 minutos, con razones basadas en el contenido del proyecto, y las versiones alternativas que proponga
  (como mínimo, una frase de 10 s y una versión de 60 s), en español e inglés.
- **FR-012**: El entregable DEBE incluir tarjetas de apoyo por presentador y bloque (máximo tres ideas clave cada
  una), una lista de verificación previa de la demostración con un plan B y al menos cinco preguntas probables con
  su respuesta breve y quién la contesta.
- **FR-013**: El guion DEBE indicar, para cada bloque, si se puede recortar al ensayar sin romper la historia.
- **FR-014**: Las preguntas que se escriben en la demo en vivo DEBEN estar probadas antes en la aplicación: el
  guion DEBE registrar la pregunta exacta, el modo (demostración o modelo real) y que la respuesta trae fuentes.
- **FR-015**: Antes de darse por terminado, el pitch DEBE quedar aprobado por al menos un integrante (Jason o
  Roberto), con su nombre y la fecha en el documento.

### Key Entities

- **Guion del pitch**: el texto completo en un idioma. Tiene un marco, un gancho, un momento S.T.A.R., una
  duración total, un conteo de palabras y una lista ordenada de bloques.
- **Bloque**: un tramo del guion. Tiene marca de tiempo, presentador que habla, presentador que maneja la
  pantalla, pantalla de la web, acción, texto hablado, pausas y énfasis, tecnicismo (si lo hay), fuente de cada
  cifra y si se puede recortar.
- **Versión alternativa**: una variante de otra duración (10 s, 60 s, u otra que se recomiende), con el contexto
  en que se usa y los bloques que conserva.
- **Tarjeta de apoyo**: las ideas clave de un bloque para un presentador.
- **Pregunta probable**: una pregunta del público con su respuesta breve y quién la contesta.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Leído en voz alta y cronometrado, el pitch dura 2:00 o menos en español y en inglés, en tres ensayos
  seguidos.
- **SC-002**: En el ensayo, el 100 % de las pantallas indicadas aparecen a tiempo con su frase, sin pantallas en
  blanco ni esperas de más de 3 segundos en silencio.
- **SC-003**: Después de verlo una vez, al menos 3 de 4 personas que no conocen el proyecto pueden decir con sus
  palabras qué hace Valer-IA, para quién es y qué la hace distinta (responde con la fuente).
- **SC-004**: Al menos 3 de 4 personas del público de prueba recuerdan el momento S.T.A.R. al día siguiente o
  preguntan por él.
- **SC-005**: El 100 % de las cifras del guion tienen su fuente en el repositorio y coinciden con ella el día de la
  presentación.
- **SC-006**: Cada presentador puede dar su parte usando solo sus tarjetas, sin leer el guion, en el tercer
  ensayo.
- **SC-007**: La revisión con la lista de la skill (gancho en los primeros 8 s, sin palabras de moda, cierre con
  invitación, cliente como héroe) no encuentra fallos.

## Assumptions

- El entregable es documentación, no un cambio en la aplicación: guion, versiones, recomendación, tarjetas y
  lista de verificación quedan en `docs/` (por ejemplo, `docs/pitch/`), en español con su versión en inglés. No se
  graba audio ni video en esta spec.
- La web se recorre en **modo demostración** para que la demo no dependa de la red ni de la clave del modelo; si
  hay red, se puede usar el modelo real, y el guion trae las dos opciones.
- **Reparto propuesto** (el equipo lo puede cambiar al ensayar): una persona narra la historia y los beneficios
  (gancho, problema, cliente, cierre) y la otra explica cómo está construido (los tecnicismos). Se alternan cada
  20–30 s para que suene a conversación y no a dos monólogos; quien no habla maneja la pantalla. El reparto
  concreto entre Jason y Roberto se decide en el plan a partir de lo que cada uno construyó y se justifica en el
  guion.
- La versión en inglés de la web es la spec 039 (en curso). Si no está lista al presentar, la web se muestra en
  español.
- El ritmo de referencia es ~120–130 palabras por minuto en español y ~130–140 en inglés; 2 minutos equivalen a
  unas 230–260 palabras habladas, sin contar las pausas de la demo.
- El video pitch de 60 s de la entrada (specs 028 y 029) sigue igual; este pitch en vivo no lo reemplaza.
- Las cifras salen del README («Cifras actuales» y «Estado del proyecto») y de los documentos de evaluación
  vigentes el día en que se escribe el guion.

## Out of Scope

- Grabar el pitch en audio o video, o generar voces sintéticas para él.
- Cambiar la aplicación web, el agente o el video pitch.
- Diapositivas: el soporte visual es la propia aplicación.
- Un pitch para inversionistas con proyecciones financieras.
