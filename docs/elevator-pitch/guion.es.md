<!-- generado por pml pitch live-render desde guion.toml v1.0.0 (sha256 042206eb79507be3000cf4e4a5287cdd568b39c6d9caacfd00b576989ab11c8e) -->

# Elevator pitch de Valer-IA · Español

v1.0.0 · Total: 1:57 · 216 palabras · Estado: borrador

- **Marco**: Strategic Narrative + Sparkline
- **Gancho**: Contrast
- **Momento S.T.A.R.**: `demo-fuentes`
- `/` pausa corta (0,5 s) · `//` pausa larga (1 s) · **negrita**: énfasis

## Resumen

| # | Bloque | Inicio | Duración | Habla | Maneja la pantalla | Pantalla |
|--:|---|---|---|---|---|---|
| 1 | gancho | 0:00 | 13 s | Roberto | Jason | `/` |
| 2 | problema-promesa | 0:13 | 19 s | Roberto | Jason | `/` |
| 3 | demo-fuentes | 0:32 | 21 s | Jason | Roberto | `/agente?vista=tecnica` |
| 4 | datos | 0:53 | 16 s | Jason | Roberto | `/agente?vista=tecnica` |
| 5 | agente | 1:09 | 14 s | Roberto | Jason | `/evidencia` |
| 6 | planificacion | 1:23 | 20 s | Jason | Roberto | `/planificacion` |
| 7 | cierre | 1:43 | 14 s | Roberto | Jason | `/whatsapp` |

## 1. gancho · 0:00 · Roberto

**Maneja la pantalla**: Jason · **Pantalla**: `/`

**Acción en pantalla**: Entrada abierta en el hero «Agentes de IA para consultar a Manuelita». El video ya se saltó antes con «Saltar el video».

> Manuelita publica información desde **1864**: informes, noticias, certificaciones. // Y aun así, si usted compra su azúcar, no encuentra en **un minuto** qué certificaciones tiene.

**Recortable**: no

## 2. problema-promesa · 0:13 · Roberto

**Maneja la pantalla**: Jason · **Pantalla**: `/`

**Acción en pantalla**: Bajar hasta «Cada dato, con su fuente.» y luego a «Garantías de cada respuesta».

> Un chatbot genérico responde rápido, pero puede **inventar** el dato. // Valer-IA, una asistente con IA de un proyecto académico, hace lo contrario: cada dato sale con su **fuente** y, si no hay evidencia, lo dice. / Jason, mostrémoslo.

**Recortable**: no

## 3. demo-fuentes · 0:32 · Jason

**Maneja la pantalla**: Roberto · **Pantalla**: `/agente?vista=tecnica`

**Acción en pantalla**: Abrir «Agente» con ?vista=tecnica, elegir el perfil «Cliente B2B», escribir la pregunta en «Tu mensaje» y pulsar «Enviar». Señalar la lista «Fuentes» bajo la respuesta.

> Roberto pregunta como un cliente por una certificación. // Miren: la respuesta trae su **fuente**, con documento y enlace. / La búsqueda es semántica: busca por **significado**, no por palabra exacta, y así casi duplica el acierto.

**Pregunta de la demo** (modo demo): «¿Qué es la certificación BONSUCRO?»

**Tecnicismo**: Búsqueda semántica con embeddings en una base vectorial (Qdrant), combinada con búsqueda léxica: «busca por significado y no por palabra exacta».

**Recortable**: no

## 4. datos · 0:53 · Jason

**Maneja la pantalla**: Roberto · **Pantalla**: `/agente?vista=tecnica`

**Acción en pantalla**: En el panel «Fuentes del turno», abrir la fuente [U1].

> ¿Y de dónde sale esa fuente? // Recolectamos **557** documentos públicos y los procesamos por capas: bronce guarda el original, plata lo limpia y oro lo convierte en fichas con su **cita**.

**Tecnicismo**: Arquitectura medallion (bronce, plata y oro): «guardamos el original intacto, lo limpiamos y lo convertimos en fichas que conservan su cita».

**Cifras**: 557 (`README.md`)

**Recortable**: sí

## 5. agente · 1:09 · Roberto

**Maneja la pantalla**: Jason · **Pantalla**: `/evidencia`

**Acción en pantalla**: Ir a «Evidencia»: mostrar el catálogo de herramientas y bajar a «Evaluaciones publicadas».

> Encima hay un agente con 26 herramientas y un enrutador que decide qué camino tomar. // Si una cita no está en la evidencia, la respuesta **no sale**.

**Tecnicismo**: Agente con enrutador y citas validadas: «antes de responder decide qué camino tomar; si una cita no está en la evidencia, la respuesta no sale».

**Cifras**: 26 (`README.md`)

**Recortable**: sí

## 6. planificacion · 1:23 · Jason

**Maneja la pantalla**: Roberto · **Pantalla**: `/planificacion`

**Acción en pantalla**: Ir a «Planificación». En «Caña disponible» poner −15, pulsar «Comparar con el plan base» y señalar «Datos sintéticos de demostración».

> Para la planta: // si esta semana llega 15 % menos caña, ¿cuánta va a azúcar, etanol y energía? Lo calcula un optimizador con programación lineal, / con **datos sintéticos**: el agente recomienda y el equipo **decide**.

**Tecnicismo**: Programación lineal (HiGHS): «las cifras no las escribe el modelo de lenguaje; las calcula un optimizador».

**Cifras**: 15 (`README.md`)

**Recortable**: no

## 7. cierre · 1:43 · Roberto

**Maneja la pantalla**: Jason · **Pantalla**: `/whatsapp`

**Acción en pantalla**: Ir a «WhatsApp» y mostrar el código QR con el mensaje «Hola, Valer-IA».

> Valer-IA también está en WhatsApp. No es un canal oficial de Manuelita; es un proyecto académico que responde con la fuente. // Escanee el código: ¿qué le pregunta **primero**?

**Recortable**: no
