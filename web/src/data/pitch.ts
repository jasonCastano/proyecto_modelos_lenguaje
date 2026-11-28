/**
 * Video pitch de Valer-IA (specs 028 y 029). Generado por `pml pitch webdata` desde
 * video/pitch/guion.toml: no editar a mano.
 */
export const PITCH_VIDEO = {
  src: "/media/pitch-valeria.mp4",
  poster: "/media/pitch-valeria.webp",
  captions: "/media/pitch-valeria.es.vtt",
};

export const PITCH_DISCLAIMER = "Video generado con IA · Valer-IA es un proyecto académico, no un canal oficial de Manuelita";

export const PITCH_SCRIPT_VERSION = "1.2.0";

export const PITCH_TRANSCRIPT: { id: string; text: string }[] = [
  { id: "gancho", text: "Manuelita nació en 1864 como un trapiche para producir azúcar. Valer-IA te ayuda a conocerla con un agente que cita fuentes." },
  { id: "problema", text: "Su información pública está repartida en informes, noticias y páginas de cuatro plataformas: caña, palma, acuicultura y frutas." },
  { id: "solucion", text: "Valer-IA reúne esa información en un solo agente para visitantes, clientes, proveedores, colaboradores y el equipo de planta; así, los aliados ahorran tiempo, toman decisiones con mayor confianza y evitan depender de información desactualizada o sin respaldo." },
  { id: "diferencia", text: "Cita cada fuente, calcula las cifras en código y te pide un sí antes de guardar algo." },
  { id: "uso", text: "Elige tu perfil, haz tu pregunta y revisa las fuentes. Si planificas producción, abre la consola con datos sintéticos." },
  { id: "accion", text: "Conocer Manuelita ya no es buscar: es preguntar. Entra a Valer-IA, elige tu perfil y haz tu primera pregunta hoy." },
];

export type PitchVersion = {
  src: string;
  poster: string;
  captions: string;
  disclaimer: string;
  version: string;
  transcript: { id: string; text: string }[];
};

/** Versiones publicadas por idioma (spec 039); si falta una, la web usa la española. */
export const PITCH_VERSIONS: { es: PitchVersion; en?: PitchVersion } = {
  es: {
    src: "/media/pitch-valeria.mp4",
    poster: "/media/pitch-valeria.webp",
    captions: "/media/pitch-valeria.es.vtt",
    disclaimer: "Video generado con IA · Valer-IA es un proyecto académico, no un canal oficial de Manuelita",
    version: "1.2.0",
    transcript: [
      { id: "gancho", text: "Manuelita nació en 1864 como un trapiche para producir azúcar. Valer-IA te ayuda a conocerla con un agente que cita fuentes." },
      { id: "problema", text: "Su información pública está repartida en informes, noticias y páginas de cuatro plataformas: caña, palma, acuicultura y frutas." },
      { id: "solucion", text: "Valer-IA reúne esa información en un solo agente para visitantes, clientes, proveedores, colaboradores y el equipo de planta; así, los aliados ahorran tiempo, toman decisiones con mayor confianza y evitan depender de información desactualizada o sin respaldo." },
      { id: "diferencia", text: "Cita cada fuente, calcula las cifras en código y te pide un sí antes de guardar algo." },
      { id: "uso", text: "Elige tu perfil, haz tu pregunta y revisa las fuentes. Si planificas producción, abre la consola con datos sintéticos." },
      { id: "accion", text: "Conocer Manuelita ya no es buscar: es preguntar. Entra a Valer-IA, elige tu perfil y haz tu primera pregunta hoy." },
    ],
  },
  en: {
    src: "/media/pitch-valeria.en.mp4",
    poster: "/media/pitch-valeria.en.webp",
    captions: "/media/pitch-valeria.en.vtt",
    disclaimer: "AI-generated video · Valer-IA is an academic project, not an official Manuelita channel",
    version: "1.0.0",
    transcript: [
      { id: "gancho", text: "Manuelita began in 1864 as a mill to produce sugar. Valer-IA helps you get to know it through an agent that cites its sources." },
      { id: "problema", text: "Its public information is spread across reports, news, and the pages of four platforms: sugarcane, palm, aquaculture, and fruit." },
      { id: "solucion", text: "Valer-IA brings it all together in one agent for visitors, customers, suppliers, employees, and the plant team, so partners save time, decide with more confidence, and stop relying on outdated or unsupported information." },
      { id: "diferencia", text: "It cites every source, calculates figures in code, and asks for a yes before saving anything." },
      { id: "uso", text: "Choose your profile, ask your question, and check the sources. If you plan production, open the console with synthetic data." },
      { id: "accion", text: "To know Manuelita, just ask. Go to Valer-IA, choose your profile, and ask your first question today." },
    ],
  },
};
