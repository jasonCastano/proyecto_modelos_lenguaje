/**
 * Diccionarios de la plataforma por área (spec 039). Cada área vive en su propio archivo para que el español y el
 * inglés se mantengan juntos; aquí solo se reúnen.
 */
import { agent } from "./agent";
import { evidence } from "./evidence";
import { home } from "./home";
import { planning } from "./planning";
import { shell } from "./shell";
import { whatsapp } from "./whatsapp";

export const messages = {
  es: {
    shell: shell.es,
    home: home.es,
    agent: agent.es,
    planning: planning.es,
    evidence: evidence.es,
    whatsapp: whatsapp.es,
  },
  en: {
    shell: shell.en,
    home: home.en,
    agent: agent.en,
    planning: planning.en,
    evidence: evidence.en,
    whatsapp: whatsapp.en,
  },
};

export type Messages = (typeof messages)["es"];
