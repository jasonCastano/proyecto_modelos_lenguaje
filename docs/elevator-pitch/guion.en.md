<!-- generado por pml pitch live-render desde guion.toml v1.0.0 (sha256 042206eb79507be3000cf4e4a5287cdd568b39c6d9caacfd00b576989ab11c8e) -->

# Valer-IA elevator pitch · English

v1.0.0 · Total: 1:54 · 227 words · Status: borrador

- **Framework**: Strategic Narrative + Sparkline
- **Hook**: Contrast
- **S.T.A.R. moment**: `demo-fuentes`
- `/` short pause (0.5 s) · `//` long pause (1 s) · **bold**: emphasis

## Summary

| # | Block | Start | Length | Speaks | Drives the screen | Screen |
|--:|---|---|---|---|---|---|
| 1 | gancho | 0:00 | 13 s | Roberto | Jason | `/` |
| 2 | problema-promesa | 0:13 | 19 s | Roberto | Jason | `/` |
| 3 | demo-fuentes | 0:32 | 20 s | Jason | Roberto | `/agente?vista=tecnica` |
| 4 | datos | 0:52 | 16 s | Jason | Roberto | `/agente?vista=tecnica` |
| 5 | agente | 1:08 | 14 s | Roberto | Jason | `/evidencia` |
| 6 | planificacion | 1:22 | 19 s | Jason | Roberto | `/planificacion` |
| 7 | cierre | 1:41 | 13 s | Roberto | Jason | `/whatsapp` |

## 1. gancho · 0:00 · Roberto

**Drives the screen**: Jason · **Screen**: `/`

**On screen**: Home open on the hero «Agentes de IA para consultar a Manuelita» (AI agents to ask Manuelita). The video was skipped beforehand with «Saltar el video».

> Manuelita has published information since 1864: reports, news, certifications. // And still, if you buy their sugar, you can't find in a minute which certifications it has.

**Can be cut**: no

## 2. problema-promesa · 0:13 · Roberto

**Drives the screen**: Jason · **Screen**: `/`

**On screen**: Scroll to «Cada dato, con su fuente.» (Every fact, with its source) and then to «Garantías de cada respuesta» (Guarantees of every answer).

> A generic chatbot answers fast, but it may invent the fact. // Valer-IA, an AI assistant from an academic project, does the opposite: every fact comes with its source, and when there's no evidence, it says so. / Jason, let's show them.

**Can be cut**: no

## 3. demo-fuentes · 0:32 · Jason

**Drives the screen**: Roberto · **Screen**: `/agente?vista=tecnica`

**On screen**: Open «Agente» with ?vista=tecnica, pick the «Cliente B2B» profile, type the question in «Tu mensaje» and press «Enviar». Point at the «Fuentes» (sources) list under the answer.

> Roberto asks like a client, about a certification. // Look: the answer brings its source, with document and link. / Search is semantic: it looks for meaning, not exact words, and that nearly doubled our hit rate.

**Demo question** (mode demo): «Which sustainability certification does Manuelita sugar have?»

**Technical point**: Semantic search with embeddings in a vector database (Qdrant), combined with keyword search: «it looks for meaning, not exact words».

**Can be cut**: no

## 4. datos · 0:52 · Jason

**Drives the screen**: Roberto · **Screen**: `/agente?vista=tecnica`

**On screen**: In the «Fuentes del turno» (sources of this turn) panel, open source [U1].

> So where does that source come from? // We collected 557 public documents and processed them in layers: bronze keeps the original, silver cleans it, and gold turns it into fact cards with their citation.

**Technical point**: Medallion architecture (bronze, silver, gold): «we keep the original untouched, clean it, and turn it into fact cards that keep their citation».

**Figures**: 557 (`README.md`)

**Can be cut**: yes

## 5. agente · 1:08 · Roberto

**Drives the screen**: Jason · **Screen**: `/evidencia`

**On screen**: Go to «Evidencia» (evidence): show the tool catalog and scroll to «Evaluaciones publicadas» (published evaluations).

> On top sits an agent with 26 tools and a router that decides which path to take. // If a citation isn't in the evidence, the answer doesn't go out.

**Technical point**: Agent with a router and validated citations: «before answering it picks a path; if a citation isn't in the evidence, the answer doesn't go out».

**Figures**: 26 (`README.md`)

**Can be cut**: yes

## 6. planificacion · 1:22 · Jason

**Drives the screen**: Roberto · **Screen**: `/planificacion`

**On screen**: Go to «Planificación» (planning). Set «Caña disponible» (available cane) to −15, press «Comparar con el plan base» (compare with base plan) and point at «Datos sintéticos de demostración» (synthetic demo data).

> For the plant: // if 15 % less cane arrives this week, how much goes to sugar, ethanol and energy? An optimizer calculates it with linear programming, / on synthetic data: the agent recommends, and the team decides.

**Technical point**: Linear programming (HiGHS): «the language model doesn't write the numbers; an optimizer calculates them».

**Figures**: 15 (`README.md`)

**Can be cut**: no

## 7. cierre · 1:41 · Roberto

**Drives the screen**: Jason · **Screen**: `/whatsapp`

**On screen**: Go to «WhatsApp» and show the QR code with the message «Hola, Valer-IA».

> Valer-IA is also on WhatsApp. It's not an official Manuelita channel; it's an academic project that answers with the source. // Scan the code: what will you ask first?

**Can be cut**: no
