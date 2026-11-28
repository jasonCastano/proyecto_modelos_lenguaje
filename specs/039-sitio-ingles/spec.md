# Feature Specification: Valer-IA en inglés con selector de idioma

**Feature Branch**: `039-sitio-ingles`

**Created**: 2026-11-28

**Status**: Draft

**Input**: User description: "usando la skill de /design-taste-frontend has que la página web tenga la opción de cambiar
a idioma. El nuevo idioma es Ingles. La opción debe permitir cambiar toda la página web al idioma seleccionado (Español
o Ingles). Para eso debes crear la misma interfaz gráfica de usuario que ya existe pero su versión en inglés americano.
Manten el uso de los colores corporativos de la empresa Ingenio Manuelita, utiliza elementos visuales que estén en
relación con los productos producidos por la empresa. Inspirate de la pagina oficial de Ingenio Manuelita
https://www.manuelita.com/ Mejora el frontend que cumpla con los requerimiento del modulo 3."

## Contexto

La plataforma web de Valer-IA tiene cinco áreas (Entrada, Agente, Planificación, Evidencia y WhatsApp; specs 026 a
032) y hoy está solo en español. El agente ya responde en el idioma de la pregunta y la voz habla español e inglés
(specs 016 y 029), pero un visitante que no lee español no puede usar la interfaz. Esta spec agrega el **inglés
americano** como segundo idioma, con un selector visible que cambia toda la plataforma, y conserva la identidad
visual de la spec 031.

La constitución fija hoy «UI en español»; esta spec la enmienda para admitir la interfaz bilingüe.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cambiar toda la web a inglés (Priority: P1)

Un visitante que no habla español entra a la web, pulsa el selector de idioma, elige «English» y toda la
plataforma pasa a inglés: navegación, textos de las cinco áreas, botones, avisos, mensajes de error, pie y la
declaración académica.

**Why this priority**: es el pedido central; sin esto, quien no lee español no puede usar Valer-IA. También sirve
para sustentar en inglés (bonus del curso).

**Independent Test**: cambiar a inglés desde la entrada y recorrer las cinco áreas comprobando que no queda texto de
interfaz en español.

**Acceptance Scenarios**:

1. **Given** la web en español, **When** el visitante elige «English» en el selector, **Then** toda la interfaz de
   la página actual cambia a inglés sin recargar ni perder lo que estaba haciendo.
2. **Given** la web en inglés, **When** navega a otra área, **Then** esa área también está en inglés.
3. **Given** la web en inglés, **When** elige «Español», **Then** todo vuelve a español.
4. **Given** cualquier idioma, **Then** la declaración «proyecto académico con IA, no es un canal oficial de
   Manuelita» está visible en ese idioma.

---

### User Story 2 - Recordar el idioma elegido (Priority: P2)

Un visitante que eligió inglés vuelve a la web otro día o abre un enlace directo a un área, y la encuentra en inglés
sin tener que elegirlo de nuevo.

**Why this priority**: evita repetir la elección en cada visita y permite compartir enlaces en inglés.

**Independent Test**: elegir inglés, cerrar y volver a abrir la web (y un enlace directo a `/whatsapp`), y comprobar
que sigue en inglés.

**Acceptance Scenarios**:

1. **Given** el visitante eligió inglés, **When** recarga o vuelve más tarde, **Then** la web abre en inglés.
2. **Given** un enlace compartido a la versión en inglés de un área, **When** otra persona lo abre, **Then** lo ve en
   inglés.
3. **Given** un visitante nuevo con el navegador en inglés, **When** entra por primera vez, **Then** la web abre en
   inglés; con el navegador en cualquier otro idioma, abre en español.

---

### User Story 3 - Conversar con Valer-IA en inglés (Priority: P2)

Con la web en inglés, el visitante habla con el agente y recibe la bienvenida, las respuestas, las fuentes, las
aprobaciones y los mensajes del sistema en inglés.

**Why this priority**: una interfaz en inglés con contenido en español sería una traducción a medias.

**Independent Test**: con la web en inglés, abrir el Agente, ver la bienvenida en inglés, preguntar «What does
Manuelita produce?» y recibir la respuesta en inglés con sus fuentes.

**Acceptance Scenarios**:

1. **Given** la web en inglés, **When** abre el Agente, **Then** la bienvenida y las sugerencias están en inglés.
2. **Given** la web en inglés, **When** pregunta en inglés, **Then** la respuesta, la etiqueta de fuentes y los
   mensajes de aprobación están en inglés; las fuentes conservan su título original.
3. **Given** la web en inglés, **Then** también salen en inglés los mensajes del sistema (aprobaciones, errores,
   avisos de límite o de modo demostración) y los textos fijos que el servidor entrega a las áreas de Evidencia y
   Planificación (títulos, descripciones, explicaciones del plan), y el agente responde en inglés aunque la pregunta
   llegue en español (decisión del integrante, Q1 = A).

---

### User Story 4 - El video pitch para quien no habla español (Priority: P3)

Con la web en inglés, el video de la entrada se entiende sin saber español.

**Why this priority**: el video es lo primero de la entrada; en español, un visitante en inglés se pierde el mensaje.

**Independent Test**: con la web en inglés, reproducir el video y comprobar que se entiende en inglés.

**Acceptance Scenarios**:

1. **Given** la web en inglés, **When** el video arranca, **Then** se reproduce una versión con **narración y
   subtítulos en inglés**, con las mismas escenas, la misma sincronía con lo que se dice y el mismo sepia de 1864 del
   primer plano (decisión del integrante, Q2 = A).
2. **Given** la web en inglés, **Then** la transcripción del video está en inglés.
3. **Given** la web en español, **Then** se reproduce el video actual, sin cambios.
4. **Given** las escenas ya generadas, **Then** la versión en inglés las reutiliza; solo si la narración de un bloque
   no cabe en su escena se regenera ese plano, con el costo confirmado antes por el integrante.

---

### Edge Cases

- Una traducción falta: se muestra el texto en español (nunca una clave vacía o un identificador) y una prueba
  impide publicar con traducciones faltantes.
- Textos más largos en inglés o en español: la navegación, los botones y las tarjetas no se desbordan de 360 a
  1920 px en ningún idioma.
- Datos y cifras: los números siguen el formato del idioma (1,234.5 en inglés; 1.234,5 en español) y las fechas
  también; las cifras no cambian de valor.
- Nombres propios y fuentes: «Manuelita», «Valer-IA», los nombres de herramientas y los títulos de las fuentes
  citadas no se traducen.
- Datos sintéticos de planificación: el aviso «datos sintéticos» aparece en el idioma activo.
- Lectores de pantalla: la página declara su idioma, para que la pronunciación sea la correcta.
- El visitante cambia de idioma con una conversación abierta: los mensajes ya enviados quedan como estaban; lo nuevo
  sale en el idioma elegido.
- La pestaña WhatsApp en inglés: el mensaje sugerido del chat sale en inglés («Hi, Valer-IA»).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La web DEBE tener un selector de idioma visible en todas las áreas, en la barra de navegación y en el
  menú móvil, con dos opciones: «Español» y «English».
- **FR-002**: Al cambiar de idioma, DEBEN cambiar todos los textos de interfaz de las cinco áreas: navegación,
  títulos, párrafos, botones, etiquetas, avisos, estados vacíos, errores, pie, títulos del documento y textos
  alternativos de imágenes.
- **FR-003**: El inglés DEBE ser inglés americano (ortografía y convenciones de Estados Unidos), escrito para la
  audiencia y no traducido palabra por palabra, con la misma voz de la spec 031.
- **FR-004**: El idioma elegido DEBE recordarse entre visitas y DEBE poder compartirse en un enlace.
- **FR-005**: La primera visita DEBE usar inglés si el navegador está en inglés y español en cualquier otro caso.
- **FR-006**: La página DEBE declarar su idioma actual a los navegadores y lectores de pantalla.
- **FR-007**: Los números y fechas DEBEN mostrarse con el formato del idioma activo, sin cambiar su valor.
- **FR-008**: La declaración académica, el aviso de datos sintéticos de la planificación y los créditos de las
  fotos DEBEN estar visibles en el idioma activo.
- **FR-009**: La pestaña WhatsApp DEBE sugerir el primer mensaje en el idioma activo («Hi, Valer-IA» en inglés).
- **FR-010**: Con la web en inglés, DEBEN salir en inglés la bienvenida y las sugerencias del agente, sus
  respuestas (aunque la pregunta llegue en español), las etiquetas de fuentes, los mensajes del sistema
  (aprobaciones, errores, límites, modo demostración) y los textos fijos que el servidor entrega a Evidencia y
  Planificación. Los títulos de las fuentes, los nombres propios y los identificadores de herramientas no se
  traducen.
- **FR-011**: La entrada DEBE mostrar, con la web en inglés, una versión del video pitch con narración en inglés
  (voz en inglés del proyecto) y subtítulos en inglés, y su transcripción en inglés. La versión en español no
  cambia.
- **FR-011a**: La versión en inglés DEBE reutilizar las escenas ya generadas y su montaje (incluido el sepia de 1864).
  Si la narración de un bloque no cabe en su escena, primero se ajusta el texto; solo si no alcanza se regenera ese
  plano, y el costo se muestra y lo aprueba el integrante antes de gastar.
- **FR-012**: Ninguna traducción puede faltar: si falta, se muestra el español y una prueba automática lo detecta
  antes de publicar.
- **FR-013**: El diseño DEBE mantener el sistema de la spec 031 (skill `design-taste-frontend`): colores del
  logotipo de Manuelita, tipografía Archivo, elementos visuales de sus productos, una sección por pantalla,
  manuelita.com como inspiración de estructura y tono, sin su logotipo, figura ni tipografía. El selector se integra
  a la barra sin romperla en ningún ancho.
- **FR-014**: La versión en inglés DEBE cumplir lo mismo que exige la constitución a la web del Módulo 3: contraste
  AA, sin desplazamiento horizontal de 360 a 1920 px, foco visible, movimiento reducido y declaración visible.

### Key Entities

- **Idioma activo**: español o inglés; se elige en el selector, se recuerda y puede venir en el enlace.
- **Texto de interfaz**: cada texto visible tiene su versión en los dos idiomas.
- **Contenido del servidor**: bienvenida, respuestas, avisos y textos de las áreas que llegan del servidor; su idioma
  sigue la User Story 3.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Con la web en inglés, un recorrido por las cinco áreas encuentra **cero** textos de interfaz en
  español (excepto nombres propios y títulos de fuentes).
- **SC-002**: Cambiar de idioma toma **un clic** y el cambio se ve en menos de 1 segundo, sin recargar.
- **SC-003**: El 100 % de los textos de interfaz tiene versión en los dos idiomas (una prueba automática lo
  verifica).
- **SC-004**: En una prueba con 5 personas angloparlantes, al menos 4 completan sin ayuda: abrir el Agente y hacer
  una pregunta, abrir la planificación y abrir el chat de WhatsApp.
- **SC-005**: Las dos versiones pasan las mismas comprobaciones de la web: contraste AA, sin desplazamiento
  horizontal en 360, 768, 1024, 1440 y 1920 px, y declaración visible.
- **SC-006**: Las pruebas de la plataforma siguen en verde y hay pruebas nuevas para el selector, la persistencia del
  idioma y la cobertura de traducciones.

## Assumptions

- Dos idiomas: español (predeterminado) e inglés americano. Agregar un tercero queda fuera del alcance.
- Las traducciones las escribe el equipo con apoyo del asistente y las revisa el integrante; no se usa traducción
  automática en vivo ni servicios externos.
- El corpus, las citas y los títulos de las fuentes siguen en su idioma original (casi todo en español); el agente
  puede responder en inglés citando fuentes en español.
- El diseño, los colores, las fotos y la estructura de las áreas no cambian; solo los textos. El selector es el único
  elemento visual nuevo.
- La voz en inglés (Phonon, spec 016) y el dictado bilingüe (spec 023) ya existen.
- El video en inglés no tiene costo esperado en Higgsfield: las escenas de Kling 4.0 no llevan audio ni texto, y la
  narración, la sincronía y el montaje se hacen en local. Las tarjetas de perfil del montaje (Visitante, Cliente…)
  se rehacen en inglés.
- El guion en inglés sigue las reglas del guion en español: cada cifra con su fuente del oro y «datos sintéticos»
  (en inglés, «synthetic data») donde se menciona la planificación.
- Los commits, el código y la documentación del proyecto siguen en español; solo la interfaz pasa a ser bilingüe.
- Requiere una enmienda de la constitución aprobada por ambos integrantes (la regla «UI en español»).
- La validación con personas (SC-004) la hace el integrante después de la implementación.
