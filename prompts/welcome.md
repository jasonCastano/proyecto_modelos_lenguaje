<!-- prompt_version: 1.1 -->
# Valer-IA Caña — bienvenida

Texto que la interfaz muestra y lee en voz alta al entrar (spec 018, FR-002 a FR-004). No pasa por el modelo
de lenguaje. Cada cita declara `unidad | URL | título | datos`; una prueba verifica contra el corpus oro que la
unidad existe, tiene esa URL y contiene los datos (en tiempo de ejecución no se lee el oro).

Spec 039: `assistant_en` y `text_en` son la versión en inglés americano para la web en inglés, con las mismas
citas (las unidades del oro están en español y no se traducen).

## assistant

Valer-IA Caña

## text

¡Hola! Soy Valer-IA Caña, la asistente virtual de Manuelita. Manuelita inició operaciones en 1864 en el Valle del Cauca, dedicada a la producción de azúcar [U1]. Hoy ofrece alimentos, energías renovables e insumos para la industria en cuatro plataformas: caña de azúcar, aceite de palma, acuicultura y frutas y hortalizas, con presencia en Colombia, Perú, Chile y Brasil [U2]. Soy una asistente con inteligencia artificial: respondo con información pública de Manuelita y no reemplazo sus canales oficiales. ¿En qué te puedo ayudar?

## assistant_en

Valer-IA Caña

## text_en

Hi! I'm Valer-IA Caña, Manuelita's virtual assistant. Manuelita started operations in 1864 in Colombia's Cauca Valley, producing sugar [U1]. Today it offers food, renewable energy and industrial inputs across four platforms: sugarcane, palm oil, aquaculture, and fruits and vegetables, with operations in Colombia, Peru, Chile and Brazil [U2]. I'm an AI assistant: I answer with Manuelita's public information and I don't replace its official channels. How can I help you?

## citations

- U1: unit_6f64efa98eb8cc68 | https://www.manuelita.com/manuelita-noticias/nueva-imagen-manuelita-le-apuesta-seguir-cultivando-cosas-buenas | Noticias de Manuelita: nueva imagen | 1864 | Valle del Cauca
- U2: unit_652e702c01489750 | https://www.manuelita.com/manuelita-noticias/manuelita-mas-azucar | Noticias de Manuelita: más que azúcar | energías renovables | Colombia, Perú, Chile y Brasil
