# Contrato: `docs/elevator-pitch/guion.toml`

Fuente única del pitch en vivo, en español e inglés. Las reglas están en [data-model.md](../data-model.md).

```toml
version = "1.0.0"
min_seconds = 105
max_seconds = 120
framework = "Strategic Narrative + Sparkline"
hook_type = "Contrast"              # Surprising Statistic | Thought-Provoking Question | Bold Statement |
                                    # Quick Analogy | Story/Anecdote | Contrast
star_moment = "demo-fuentes"
allowed_years = ["1864"]
approved_by = ""                    # nombre completo al aprobar (FR-015)
approved_on = ""                    # AAAA-MM-DD

[wpm]
es = 125
en = 135

[presenters.jason]
name = "Jason Alejandro Castaño"
role = { es = "Datos, búsqueda y demo", en = "Data, search and demo" }

[presenters.roberto]
name = "Roberto José Guerrero"
role = { es = "Historia, agente y cierre", en = "Story, agent and close" }

[[block]]
id = "gancho"
beat = "gancho"
speaker = "roberto"
driver = "jason"
route = "/"
action = { es = "Entrada abierta en el hero; no se reproduce el video", en = "Home open on the hero; the video is not played" }
text = { es = "Texto con / pausas cortas y // largas.", en = "Text with / short and // long pauses." }
emphasis = ["fuente"]
demo_s = 0
cuttable = false
card = { es = ["idea 1", "idea 2"], en = ["idea 1", "idea 2"] }

[[block.figures]]
value = "557"
source = "README.md"

# Bloque con demo en vivo
[[block]]
id = "demo-fuentes"
# ...
question = { es = "¿Qué certificaciones tiene el azúcar de Manuelita?", en = "What certifications does Manuelita's sugar have?" }
question_mode = "demo"
technical = { es = "Tecnicismo + explicación simple", en = "Technical point + plain explanation" }

[[short]]
id = "10s"
context = { es = "Pasillo o presentación rápida", en = "Hallway or quick intro" }
speakers = ["roberto"]
keeps = ["gancho", "promesa"]
text = { es = "...", en = "..." }
```

**Compatibilidad**: los campos nuevos se añaden como opcionales; renombrar o quitar uno sube la versión mayor del
guion.
