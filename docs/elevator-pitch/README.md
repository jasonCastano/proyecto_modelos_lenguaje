# Elevator pitch en vivo de Valer-IA (spec 040)

Pitch de **2 minutos** como máximo, en español y en inglés. Lo dicen **Jason Alejandro Castaño** y **Roberto José
Guerrero** mientras recorren la aplicación web de Valer-IA: uno habla y el otro maneja la pantalla. No reemplaza al
video pitch de 60 s de la entrada (specs 028 y 029) ni al pitch de 7 minutos de la sustentación
([`rubrica_modulo3.md`](../rubrica_modulo3.md) §7.2).

| Archivo | Qué es |
|---|---|
| [`guion.toml`](guion.toml) | **Fuente única**, bilingüe. Se edita a mano |
| [`guion.es.md`](guion.es.md) | Guion en español: bloques, tiempos, quién habla, quién maneja, acción en pantalla (generado) |
| [`guion.en.md`](guion.en.md) | Guion en inglés (generado) |
| [`tarjetas.md`](tarjetas.md) | Tarjetas de apoyo por presentador: ideas clave cuando habla y acciones cuando maneja (generado) |
| [`versiones-cortas.md`](versiones-cortas.md) | Versiones de 10 s y 60 s, en los dos idiomas (generado) |

```bash
uv run pml pitch live-validate        # duración, rutas, cifras con fuente, declaraciones, palabras de moda
uv run pml pitch live-render          # vuelve a generar los Markdown tras editar guion.toml
```

`live-validate` falla si los Markdown no corresponden al `guion.toml` actual. Mide la duración a 125 palabras por
minuto en español y 135 en inglés, más las pausas marcadas y los segundos de demo. Hoy da **1:57 en español** (216
palabras) y **1:54 en inglés** (227).

## Recomendación de duración

**Mantener 2 minutos como versión principal y no alargarla.**

- **Por qué no más**:
  - El proyecto tiene material para mucho más: datos, búsqueda, agente, cinco perfiles, planificación, voz,
    dictado, avatar, WhatsApp y evidencia. Pero un elevator pitch sirve para despertar la pregunta «cuéntame
    más», no para explicarlo todo.
  - Con más de tres ideas el público pierde el hilo, y la demo en vivo, que es lo que más se recuerda, pierde
    fuerza.
  - Para un contexto largo ya existe el pitch de 7 minutos con la demo en WhatsApp desde el teléfono de un
    invitado ([`rubrica_modulo3.md`](../rubrica_modulo3.md) §7.2). Esa es la versión extendida.
- **Por qué no menos como versión principal**: en menos de 2 minutos no caben a la vez la demo con fuentes y la
  planificación, que son lo que distingue al proyecto de un chatbot cualquiera.
- **Qué queda fuera a propósito**: voz, dictado y avatar (se muestran si preguntan), los cinco perfiles uno por uno,
  la memoria y la aprobación humana, el blindaje contra inyección y la evaluación detallada. Todo eso va a las
  preguntas.

| Contexto | Versión | Quién | Qué conserva |
|---|---|---|---|
| Jurado, sustentación corta, reunión | **2 min** ([`guion.es.md`](guion.es.md)) | Los dos | Los 7 bloques |
| Se pasa de tiempo en el ensayo | **1:30 aprox.** | Los dos | Sin `datos` ni `agente` (los bloques recortables) |
| Jurado con poco tiempo, feria | **60 s** ([`versiones-cortas.md`](versiones-cortas.md)) | Uno o los dos | Gancho, promesa, demo, planificación y cierre, sin tecnicismos |
| Pasillo, «¿y ustedes qué hacen?» | **10 s** | Roberto | Una frase |
| Sustentación de 15 min | **7 min** ([`rubrica_modulo3.md`](../rubrica_modulo3.md) §7.2) | Los dos | Demo en WhatsApp con un invitado |

## Reparto

Sigue los roles de la constitución (§7) y la división del Módulo 3 ([`rubrica_modulo3.md`](../rubrica_modulo3.md)
§3). Cada uno explica lo que construyó, así puede defenderlo en las preguntas.

- **Roberto** (LLM y aplicación): cuenta la historia (gancho, problema y promesa, cierre) y explica el agente
  (enrutador y citas validadas).
- **Jason** (datos y pipeline): explica de dónde sale la fuente (capas bronce, plata y oro), la búsqueda semántica
  y el optimizador.
- **Quien no habla maneja la pantalla.** Así nadie explica mientras busca dónde hacer clic, y la pantalla va un paso
  adelante de la frase.
- La voz cambia 4 veces, con frases puente: «Jason, mostrémoslo» y la pregunta «¿Y de dónde sale esa fuente?».
  Suena a conversación entre dos personas y no a dos monólogos.

| # | Tiempo | Habla | Maneja | Pantalla | Tecnicismo |
|--:|---|---|---|---|---|
| 1 | 0:00–0:13 | Roberto | Jason | `/` (hero) | — |
| 2 | 0:13–0:32 | Roberto | Jason | `/` (garantías) | — |
| 3 | 0:32–0:53 | Jason | Roberto | `/agente?vista=tecnica` | Búsqueda semántica |
| 4 | 0:53–1:09 | Jason | Roberto | `/agente` (fuente abierta) | Capas bronce, plata y oro |
| 5 | 1:09–1:23 | Roberto | Jason | `/evidencia` | Enrutador y citas validadas |
| 6 | 1:23–1:43 | Jason | Roberto | `/planificacion` | Programación lineal |
| 7 | 1:43–1:57 | Roberto | Jason | `/whatsapp` | — |

**Marco** (skill `elevator-pitch-techniques`):

- **Strategic Narrative** con la tensión de **Sparkline**: información dispersa y chatbots que inventan, frente a
  una respuesta con su fuente.
- **Gancho por contraste**: información pública desde 1864, y aun así no se encuentra en un minuto.
- **Momento S.T.A.R.**: la pregunta en vivo que vuelve con su fuente.
- El cliente es el héroe («si usted compra su azúcar…») y el cierre invita a hacerle una pregunta por WhatsApp.

### En inglés

- Mismos bloques, voces y pantallas. Es una adaptación para decir en voz alta, no una traducción palabra por
  palabra.
- **Web en inglés**: la spec 039 (web bilingüe y video pitch en inglés) llega en el mismo PR que este pitch. Para
  la versión en inglés se abre la web con `?lang=en` o con el selector «ES | EN» de la barra; el video de la
  entrada también sale en inglés.
- Si se presenta antes de fusionar ese PR, el pitch en inglés va **sobre la web en español**, y Roberto lo dice al
  empezar la demo: «the site is in Spanish; the answers follow your language».
- Pendiente: actualizar las acciones en inglés de `guion.toml` para abrir las rutas con `?lang=en`.

## Antes de presentar

- [ ] La web abierta en la entrada (`/`), con el video ya saltado («Saltar el video»). Si no, el video arranca
      solo en la primera visita de la sesión.
- [ ] Segunda pestaña en `/agente?vista=tecnica`, con el perfil «Cliente B2B» y el panel «Fuentes y memoria»
      visible.
- [ ] Ver si arriba aparece «Modo demostración: respuestas guionadas». Así se sabe qué pregunta usar (tabla
      siguiente).
- [ ] Pregunta del bloque 3 probada **ese día**, en el mismo modo, con respuesta y lista «Fuentes».
- [ ] `/planificacion` cargada: el plan base se calcula solo, sin modelo ni clave.
- [ ] `/whatsapp` muestra el código QR. Necesita `VALERIA_WHATSAPP_NUMBER` en el servidor; si no, ver el plan B.
- [ ] Cifras revisadas contra su fuente (`uv run pml pitch live-validate` sin errores): 557 y 26 en `README.md`.
- [ ] Sonido del portátil apagado: la voz de Valer-IA no se usa en el pitch y compite con los presentadores.

| Modo | Español | Inglés | Probada |
|---|---|---|---|
| **Demostración** (sin clave; respuestas extractivas) | «¿Qué es la certificación BONSUCRO?» | «Which sustainability certification does Manuelita sugar have?» | ✅ 2026-11-28: cita la noticia Bonsucro y el informe; en inglés, ISCC con el informe de sostenibilidad |
| **Real** (DeepSeek) | «Compro azúcar para mi empresa, ¿qué certificaciones tienen?» | «What certifications does Manuelita's sugar have?» | Pendiente: probar en el ensayo con la clave |

**No usar en modo demostración** la pregunta del modo real ni «What is the BONSUCRO certification?». La búsqueda
extractiva devuelve fragmentos sin relación (comprobado el 2026-11-28).

## Plan B

| Si pasa esto | Hacer esto |
|---|---|
| Sin red o sin clave del modelo | La web pasa sola a modo demostración. Usar la pregunta del modo demostración; el texto del guion no cambia |
| El modelo tarda | Quien habla sigue con la frase («Miren: la respuesta trae su fuente…») y señala la respuesta cuando llega. Nunca más de 3 s en silencio |
| La respuesta sale sin fuentes o fuera de tema | No comentarlo. Abrir `/evidencia` y seguir con el bloque 5. En las preguntas, explicar que el modo demostración es extractivo |
| `/whatsapp` dice «El chat de WhatsApp no está disponible» | Cerrar en `/agente` con el botón «Habla con Valer-IA aquí» y cambiar la última frase: «Pregúntele aquí mismo» |
| El ensayo pasa de 2:00 | Recortar los bloques `datos` y `agente` (quedan unos 1:30) |
| Falta uno de los dos | Versión de 60 s con una sola persona (abajo) |

## Preguntas probables

Responder con el repositorio o la web, nunca con cifras de memoria.

| # | Pregunta | Respuesta breve | Responde |
|--:|---|---|---|
| 1 | ¿Por qué no usar ChatGPT? | Un modelo general responde con lo que aprendió, sin decir de dónde. Valer-IA solo responde con la evidencia que recupera del corpus público, cita cada dato y, si no hay evidencia, lo dice. | Roberto |
| 2 | ¿De dónde salen los datos? ¿Es legal? | Fuentes públicas: sitio oficial, informes, YouTube y prensa, recolectadas respetando `robots.txt`, el sitemap y límites de tasa. Instagram y Linktree quedaron fuera porque su `robots.txt` lo prohíbe. El original se guarda intacto con su hash (capa bronce). | Jason |
| 3 | ¿Cómo saben que la búsqueda funciona? | Con 40 preguntas etiquetadas: Recall@10 pasó de 0,371 con búsqueda por palabras a 0,686 con búsqueda semántica ([`evaluacion_modulo2.md`](../evaluacion_modulo2.md)). | Jason |
| 4 | ¿Qué tan bien elige el camino el agente? | El enrutador acertó 43 de 44 consultas etiquetadas, un 97,7 % (README, «Cifras actuales»). Las reglas deciden sin llamar al modelo cuando la señal es clara. | Roberto |
| 5 | ¿Los datos de la planta son reales? | No. Son sintéticos y declarados: demuestran la capacidad, no la operación de Manuelita. Con los datos de una planta, sería un piloto. | Jason |
| 6 | ¿Guardan lo que les escribo? | La memoria se guarda con permiso y se puede borrar («Borrar mi memoria»). Toda escritura pide un «sí». En WhatsApp el número se convierte en un seudónimo y no se guarda. | Roberto |
| 7 | ¿Qué modelos usan? | DeepSeek por API para redactar; embeddings `multilingual-e5-small` en local y Qdrant para buscar; voz Phonon y dictado faster-whisper, ambos locales. | Jason |
| 8 | ¿Esto lo usa Manuelita? | No. Es un proyecto académico y no es un canal oficial de Manuelita. Solo usa información pública. | Roberto |

## Una sola persona

Usar la versión de **60 s** ([`versiones-cortas.md`](versiones-cortas.md)). Quien presenta maneja su propia
pantalla:

1. empieza en `/` mientras dice el gancho;
2. escribe la pregunta en `/agente` mientras dice «Miren»;
3. pasa por `/planificacion` con «Caña disponible» en −15 y cierra en `/whatsapp`.

Se omiten los pases de voz («Jason, mostrémoslo»). Escribir mientras se habla cuesta, así que conviene tener la
pregunta copiada y pegarla.

## Ensayos

Meta (spec 040): 2:00 o menos en tres ensayos seguidos por idioma (SC-001), sin silencios de más de 3 s (SC-002) y,
en el tercer ensayo, cada uno solo con sus tarjetas (SC-006).

| Fecha | Idioma | Tiempo | Silencios > 3 s | Solo con tarjetas | Notas |
|---|---|---|---|---|---|
| | es | | | | |
| | es | | | | |
| | es | | | | |
| | en | | | | |
| | en | | | | |
| | en | | | | |

**Prueba con público** (SC-003, SC-004), con 4 personas que no conocen el proyecto:

| Persona | Justo después: ¿qué hace, para quién, qué la distingue? | Al día siguiente: ¿qué recuerda? |
|---|---|---|
| 1 | | |
| 2 | | |
| 3 | | |
| 4 | | |

## Aprobación

**Revisión con la skill** (2026-11-28, sobre la v1.0.0; SC-007):

- [x] El gancho llega antes de los 8 s y no empieza hablando del equipo. El contraste aparece en la segunda frase,
      a unos 7 s.
- [x] No hay palabras de moda. `live-validate` revisa la lista de research R6 en los dos idiomas.
- [x] El cliente es el héroe: «si usted compra su azúcar». Valer-IA es la guía.
- [x] El cierre invita a algo concreto: escanear el código y hacer una pregunta.
- [x] Tres ideas: respuestas con fuente, cómo está construido y planificación. Cada tecnicismo va con su
      explicación simple.
- [x] Declaraciones: asistente con IA de un proyecto académico, no es un canal oficial de Manuelita, y datos
      sintéticos en la planificación.
- [x] Sin cifras sin fuente. 557 y 26 están en `README.md`; 15 % es el escenario de la planificación.
- [ ] Ensayos cronometrados y prueba con público: los registran los presentadores en las tablas de arriba.

**Aprobación** (FR-015): pendiente. La da Jason o Roberto llenando `approved_by` y `approved_on` en `guion.toml`
y corriendo `uv run pml pitch live-render`. Si cambia el texto después, se sube `version` y se vacía la aprobación.

## Uso de IA

El guion, las versiones, las tarjetas y este documento se redactaron con asistencia de **Claude Code**, con la
skill `elevator-pitch-techniques` (marcos de Raskin, Duarte y Westfall). Las cifras se verificaron contra el
repositorio y las preguntas de la demo se probaron en la aplicación. Los integrantes revisan, ensayan y aprueban
el texto antes de usarlo (constitución, principio IX).
