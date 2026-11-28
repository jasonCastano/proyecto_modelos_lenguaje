/**
 * Textos del área «home» (spec 039). El inglés se declara con el tipo del español: si le falta o le sobra una
 * clave, no compila (FR-012). Inglés americano según specs/039-sitio-ingles/copy-en.md.
 *
 * Los textos que ya viven en `data/` (perfiles, productos, plataformas y fotos) se mantienen allí en español; aquí
 * el español deja esos registros vacíos y el componente cae al dato original, de modo que la salida en español no
 * cambia. El inglés los traduce por clave.
 */
interface PlatformCopy {
  name: string;
  line: string;
}

interface FaqCopy {
  q: string;
  a: string;
  linkLabel?: string;
}

const es = {
  hero: {
    notice: "Proyecto académico con IA. No es un canal oficial de Manuelita.",
    title: "Agentes de IA para consultar a Manuelita",
    lead: "Valer-IA responde a cinco perfiles con 26 herramientas y la fuente de cada dato, y reparte la caña de la semana con un optimizador.",
    planning: "Ver la planificación",
  },
  app: {
    title: "Respuestas con la fuente de cada dato",
    lead: "Pregunta por productos, certificaciones o programas para proveedores. Cada cifra llega con la cita del documento del que sale.",
    windowTitle: "Valer-IA · Agente",
    threadsLabel: "Conversaciones",
    threads: [
      { title: "Certificaciones del azúcar", profile: "Cliente B2B" },
      { title: "Programas para proveedores", profile: "Proveedor cañero" },
      { title: "Línea ética", profile: "Colaborador" },
      { title: "Plan con 15 % menos caña", profile: "Planificador industrial" },
    ],
    activeProfile: "Cliente B2B",
    ask: "Compro azúcar para mi empresa, ¿qué certificaciones tienen?",
    answerBefore: "Manuelita Azúcar y Energía está certificada en FSSC 22000, de inocuidad alimentaria ",
    answerMiddle:
      ", y pasó la recertificación de Bonsucro en enero de 2024, con la versión 5.2 del estándar",
    meta: (count: number, tool: string) => `${count} fuentes · herramienta: ${tool}`,
    sourcesLabel: "Fuentes de la respuesta",
    sourcesTitle: "Fuentes",
    go: "Pregunta tú mismo en la vista del agente",
  },
  profiles: {
    title: "Un agente para cada perfil",
    lead: "Elige con quién hablas o preséntate. Valer-IA ajusta su foco y sus herramientas a tu perfil.",
  },
  businesses: {
    title: "Los negocios de Manuelita que conoce",
    lead: "Valer-IA responde sobre las cuatro plataformas públicas de Manuelita.",
    productsOf: (name: string) => `Productos de ${name}`,
    platforms: {} as Record<string, PlatformCopy>,
  },
  products: {} as Record<string, string>,
  photoAlts: {} as Record<string, string>,
  statement: {
    phrase: "Cada dato, con su fuente.",
    sub: "Sin evidencia en el corpus, Valer-IA lo dice y te da el canal oficial.",
  },
  planning: {
    title: "La caña de la semana, repartida por un optimizador",
    lead: "Si llega menos caña, Valer-IA calcula cuánto azúcar, etanol y energía cumplen los compromisos, qué lo limita y una alternativa. Usa datos sintéticos.",
    open: "Abrir la planificación",
    resume: "Reanudar el diagrama",
    pause: "Pausar el diagrama",
    diagramTitle: "La caña entra al optimizador, que la reparte entre azúcar, etanol y energía.",
    cane: "Caña",
    optimizer: "Optimizador",
    linearProgramming: "programación lineal",
  },
  guarantees: {
    title: "Garantías de cada respuesta",
    lead: "Valer-IA responde solo con información pública de Manuelita y te muestra de dónde sale.",
    items: [
      {
        title: "Cita el documento de cada dato",
        body: "La fuente aparece junto a la respuesta y se abre en un paso.",
      },
      {
        title: "Calcula las cifras en código",
        body: "Sumas, promedios y repartos salen de una herramienta, nunca del modelo.",
      },
      {
        title: "Pide tu «SÍ» antes de guardar",
        body: "Recordar tu perfil o guardar una propuesta espera tu permiso.",
      },
      {
        title: "Dice cuando no sabe",
        body: "Sin evidencia en el corpus, lo dice y te da el canal oficial.",
      },
    ],
  },
  evidence: {
    title: "Herramientas que puedes revisar",
    lead: "El catálogo de 26 herramientas, la traza de cada turno, los servicios y las evaluaciones están abiertos.",
    traceLabel: "Traza de un turno",
    trace: {
      routerDetail: "ruta documentos",
      routerBy: "reglas",
      searchDetail: "8 fragmentos",
      validate: "validar citas",
      validateCount: "2 de 2",
      answer: "respuesta",
      answerDetail: "con fuentes",
    },
    open: "Ver la evidencia",
    roles: {
      qdrant: "Búsqueda híbrida en el corpus",
      deepseek: "Modelo de lenguaje",
      langchain: "Agente, router y memoria",
      fastapi: "API de la plataforma",
      whatsapp: "Canal con OpenClaw",
      python: "Optimizador y herramientas",
    } as Record<string, string>,
    langchainName: "LangChain y LangGraph",
  },
  faq: {
    title: "Preguntas frecuentes",
    items: [
      {
        q: "¿Es un canal oficial de Manuelita?",
        a: "No. Es un proyecto académico de la Maestría en IA y Ciencia de Datos de la UAO y responde solo con información pública.",
      },
      {
        q: "¿De dónde salen las respuestas?",
        a: "Del sitio de Manuelita, sus informes de sostenibilidad y noticias públicas, con la cita de cada fragmento.",
      },
      {
        q: "¿Puedo usarla por WhatsApp?",
        a: "Sí. El mismo agente responde en el número de WhatsApp del proyecto, con los mismos perfiles.",
        linkLabel: "Ve a la pestaña WhatsApp",
      },
      {
        q: "¿Las cifras de planificación son reales?",
        a: "No. Son datos sintéticos de demostración: muestran la capacidad del optimizador, no la operación de Manuelita.",
      },
      {
        q: "¿Guarda lo que escribo?",
        a: "Solo lo que apruebas con «SÍ». Con /olvidar borras tu perfil guardado.",
      },
    ] as FaqCopy[],
  },
  pitch: {
    label: "Video pitch: conoce Valer-IA en un minuto",
    captionsLabel: "Español",
    watch: "Ver el video",
    unmute: "Activar sonido",
    mute: "Silenciar",
    skip: "Saltar el video",
    error: "El video no está disponible; aquí tienes la transcripción.",
    start: "Empezar con Valer-IA",
    transcript: "Ver la transcripción",
  },
};

export type HomeMessages = typeof es;

const en: HomeMessages = {
  hero: {
    notice: "Academic AI project. Not an official Manuelita channel.",
    title: "AI agents to ask about Manuelita",
    lead: "Valer-IA answers five profiles with 26 tools and the source of every fact, and splits the week's sugarcane with an optimizer.",
    planning: "See the planning",
  },
  app: {
    title: "Answers with the source of every fact",
    lead: "Ask about products, certifications or supplier programs. Every figure comes with a citation from the document it comes from.",
    windowTitle: "Valer-IA · Agent",
    threadsLabel: "Conversations",
    threads: [
      { title: "Sugar certifications", profile: "B2B customer" },
      { title: "Supplier programs", profile: "Sugarcane supplier" },
      { title: "Ethics hotline", profile: "Employee" },
      { title: "Plan with 15% less sugarcane", profile: "Production planner" },
    ],
    activeProfile: "B2B customer",
    ask: "I buy sugar for my company. What certifications do you have?",
    answerBefore: "Manuelita Azúcar y Energía is FSSC 22000 certified for food safety ",
    answerMiddle:
      ", and passed its Bonsucro recertification in January 2024, under version 5.2 of the standard",
    meta: (count: number, tool: string) => `${count} sources · tool: ${tool}`,
    sourcesLabel: "Sources for this answer",
    sourcesTitle: "Sources",
    go: "Ask your own question in the agent view",
  },
  profiles: {
    title: "One agent for every profile",
    lead: "Pick who you are talking to, or introduce yourself. Valer-IA adjusts its focus and tools to your profile.",
  },
  businesses: {
    title: "The Manuelita businesses it knows",
    lead: "Valer-IA answers questions about Manuelita's four public business platforms.",
    productsOf: (name: string) => `${name} products`,
    platforms: {
      cana: { name: "Sugarcane", line: "Sugar, bioethanol and renewable energy, in Colombia and Peru." },
      palma: { name: "Oil palm", line: "Palm oil and biodiesel, in Colombia." },
      frutas: { name: "Fruits and vegetables", line: "Table grapes and vegetables, in Peru." },
      acuicultura: { name: "Aquaculture", line: "Mussels, in Chile." },
    },
  },
  products: {
    cane: "Sugarcane",
    sugar: "Sugar",
    ethanol: "Bioethanol",
    power: "Renewable energy",
    molasses: "Molasses",
    palm: "Oil palm",
    grape: "Table grapes",
    mussel: "Mussels",
  },
  photoAlts: {
    cana: "Rows of young sugarcane in a field",
    cosecha: "Sugarcane plantation with hills in the background and stacks of cut cane",
    azucar: "Backlit sugar crystals",
    palma: "Oil palm plantation next to a road",
    uva: "Vineyard in the fall at the foot of a mountain range",
    mejillones: "Mussels attached to a rock",
  },
  statement: {
    phrase: "Every fact, with its source.",
    sub: "When the corpus has no evidence, Valer-IA says so and gives you the official channel.",
  },
  planning: {
    title: "The week's sugarcane, split by an optimizer",
    lead: "If less sugarcane comes in, Valer-IA works out how much sugar, ethanol and energy meet the commitments, what limits the plan and one alternative. It uses synthetic data.",
    open: "Open the planning",
    resume: "Resume the diagram",
    pause: "Pause the diagram",
    diagramTitle: "Sugarcane goes into the optimizer, which splits it between sugar, ethanol and energy.",
    cane: "Sugarcane",
    optimizer: "Optimizer",
    linearProgramming: "linear programming",
  },
  guarantees: {
    title: "What every answer guarantees",
    lead: "Valer-IA answers only with Manuelita's public information and shows you where it comes from.",
    items: [
      {
        title: "Cites the document behind every fact",
        body: "The source appears next to the answer and opens in one step.",
      },
      {
        title: "Calculates figures in code",
        body: "Sums, averages and splits come from a tool, never from the model.",
      },
      {
        title: "Asks for your “YES” before saving",
        body: "Remembering your profile or saving a proposal waits for your permission.",
      },
      {
        title: "Says when it doesn't know",
        body: "When the corpus has no evidence, it says so and gives you the official channel.",
      },
    ],
  },
  evidence: {
    title: "Tools you can review",
    lead: "The catalog of 26 tools, the trace of every turn, the services and the evaluations are open.",
    traceLabel: "Trace of one turn",
    trace: {
      routerDetail: "routes to documents",
      routerBy: "rules",
      searchDetail: "8 chunks",
      validate: "validate citations",
      validateCount: "2 of 2",
      answer: "answer",
      answerDetail: "with sources",
    },
    open: "See the evidence",
    roles: {
      qdrant: "Hybrid search over the corpus",
      deepseek: "Language model",
      langchain: "Agent, router and memory",
      fastapi: "Platform API",
      whatsapp: "Channel through OpenClaw",
      python: "Optimizer and tools",
    },
    langchainName: "LangChain and LangGraph",
  },
  faq: {
    title: "Frequently asked questions",
    items: [
      {
        q: "Is this an official Manuelita channel?",
        a: "No. It is an academic project of the Master's in AI and Data Science at UAO, and it answers only with public information.",
      },
      {
        q: "Where do the answers come from?",
        a: "From Manuelita's website, its sustainability reports and public news, with a citation for every passage.",
      },
      {
        q: "Can I use it on WhatsApp?",
        a: "Yes. The same agent answers on the project's WhatsApp number, with the same profiles.",
        linkLabel: "Go to the WhatsApp tab",
      },
      {
        q: "Are the planning figures real?",
        a: "No. They are synthetic demo data: they show what the optimizer can do, not Manuelita's operations.",
      },
      {
        q: "Does it store what I type?",
        a: "Only what you approve with “YES”. Type /olvidar to delete your saved profile.",
      },
    ],
  },
  pitch: {
    label: "Pitch video: meet Valer-IA in one minute",
    captionsLabel: "Spanish",
    watch: "Watch the video",
    unmute: "Turn on sound",
    mute: "Mute",
    skip: "Skip the video",
    error: "The video isn't available; here is the transcript.",
    start: "Get started with Valer-IA",
    transcript: "See the transcript",
  },
};

export const home = { es, en };
