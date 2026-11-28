/**
 * Perfiles de la plataforma para la entrada y el agente (spec 026). Las claves son las de
 * `config/profiles.toml`; los textos dicen qué puede pedir cada público, con consultas de ejemplo.
 */
import type { ProductKey } from "../components/brand/ProductGlyphs";
import { getLanguage, type Language } from "../i18n";

export interface AudienceCard {
  key: string;
  label: string;
  glyph: ProductKey;
  /** Para quién es, en segunda persona y en ≤ 40 caracteres (spec 027, design.md). */
  forWhom: string;
  canAsk: string;
  example: string;
  suggestions: string[];
}

export const AUDIENCE_CARDS: AudienceCard[] = [
  {
    key: "visitante",
    label: "Visitante",
    glyph: "cane",
    forWhom: "Quieres conocer Manuelita",
    canAsk: "Qué hace Manuelita, sus negocios, su historia y sus cifras públicas, con fuentes.",
    example: "¿Qué produce Manuelita y en qué países está?",
    suggestions: [
      "¿Qué produce Manuelita y en qué países está?",
      "¿Cuánta energía genera el ingenio con bagazo?",
      "Resume el último informe de sostenibilidad.",
    ],
  },
  {
    key: "cliente",
    label: "Cliente B2B",
    glyph: "sugar",
    forWhom: "Compras para tu empresa",
    canAsk: "Productos, certificaciones y fichas técnicas; una cotización pasa a un asesor con tu «Sí».",
    example: "Compro azúcar para mi empresa, ¿qué certificaciones tienen?",
    suggestions: [
      "Compro azúcar para mi empresa, ¿qué certificaciones tienen?",
      "¿Qué tipos de azúcar y de alcohol ofrecen?",
      "Quiero una cotización de azúcar refinada.",
    ],
  },
  {
    key: "proveedor",
    label: "Proveedor cañero",
    glyph: "cane",
    forWhom: "Entregas caña al ingenio",
    canAsk: "Programas para proveedores y buenas prácticas publicadas; no reemplaza la asistencia de campo.",
    example: "Soy proveedor de caña, ¿qué programas de apoyo tienen?",
    suggestions: [
      "Soy proveedor de caña, ¿qué programas de apoyo tienen?",
      "¿Qué prácticas de sostenibilidad piden a los proveedores?",
      "¿Cómo se mide la calidad de la caña que entrego?",
    ],
  },
  {
    key: "colaborador",
    label: "Colaborador",
    glyph: "molasses",
    forWhom: "Trabajas en Manuelita",
    canAsk: "Ética, línea de transparencia, seguridad y salud en el trabajo, según documentos públicos.",
    example: "¿Cómo reporto un caso a la línea ética?",
    suggestions: [
      "¿Cómo reporto un caso a la línea ética?",
      "¿Qué dice la política de seguridad y salud en el trabajo?",
      "¿Qué es el programa de transparencia empresarial?",
    ],
  },
  {
    key: "planificador",
    label: "Planificador industrial",
    glyph: "power",
    forWhom: "Planeas la producción de la semana",
    canAsk: "El reparto de la caña entre azúcar, etanol y energía con un optimizador, sobre datos sintéticos.",
    example: "Tenemos 15 % menos caña esta semana. ¿Cómo cumplimos azúcar, etanol y energía?",
    suggestions: [
      "Tenemos 15 % menos caña esta semana. ¿Cómo cumplimos azúcar, etanol y energía?",
      "¿Qué pasa si el precio del etanol sube 10 %?",
      "Muéstrame el estado de la planta y los compromisos de la semana.",
    ],
  },
];

/** Las mismas tarjetas en inglés americano (spec 039); las claves y los glifos no cambian. */
export const AUDIENCE_CARDS_EN: AudienceCard[] = [
  {
    key: "visitante",
    label: "Visitor",
    glyph: "cane",
    forWhom: "You want to learn about Manuelita",
    canAsk: "What Manuelita does, its businesses, its history and its public figures, with sources.",
    example: "What does Manuelita produce and in which countries does it operate?",
    suggestions: [
      "What does Manuelita produce and in which countries does it operate?",
      "How much energy does the mill generate from bagasse?",
      "Summarize the latest sustainability report.",
    ],
  },
  {
    key: "cliente",
    label: "B2B customer",
    glyph: "sugar",
    forWhom: "You buy for your company",
    canAsk: "Products, certifications and data sheets; a quote goes to a sales advisor after your “Yes”.",
    example: "I buy sugar for my company. What certifications do you have?",
    suggestions: [
      "I buy sugar for my company. What certifications do you have?",
      "What types of sugar and alcohol do you offer?",
      "I want a quote for refined sugar.",
    ],
  },
  {
    key: "proveedor",
    label: "Sugarcane supplier",
    glyph: "cane",
    forWhom: "You deliver sugarcane to the mill",
    canAsk: "Supplier programs and published good practices; it doesn't replace field support.",
    example: "I'm a sugarcane supplier. What support programs do you have?",
    suggestions: [
      "I'm a sugarcane supplier. What support programs do you have?",
      "What sustainability practices do you ask of suppliers?",
      "How is the quality of the sugarcane I deliver measured?",
    ],
  },
  {
    key: "colaborador",
    label: "Employee",
    glyph: "molasses",
    forWhom: "You work at Manuelita",
    canAsk: "Ethics, the transparency line, and workplace health and safety, based on public documents.",
    example: "How do I report a case to the ethics line?",
    suggestions: [
      "How do I report a case to the ethics line?",
      "What does the workplace health and safety policy say?",
      "What is the business transparency program?",
    ],
  },
  {
    key: "planificador",
    label: "Production planner",
    glyph: "power",
    forWhom: "You plan the week's production",
    canAsk: "How sugarcane is split between sugar, ethanol and energy with an optimizer, on synthetic data.",
    example: "We have 15% less sugarcane this week. How do we meet sugar, ethanol and energy targets?",
    suggestions: [
      "We have 15% less sugarcane this week. How do we meet sugar, ethanol and energy targets?",
      "What happens if the ethanol price goes up 10%?",
      "Show me the plant status and this week's commitments.",
    ],
  },
];

/** Tarjetas del idioma pedido (por defecto, el activo). */
export function audienceCards(language: Language = getLanguage()): AudienceCard[] {
  return language === "en" ? AUDIENCE_CARDS_EN : AUDIENCE_CARDS;
}

export function audienceCard(key: string, language: Language = getLanguage()): AudienceCard {
  const cards = audienceCards(language);
  return cards.find((card) => card.key === key) ?? cards[0];
}
