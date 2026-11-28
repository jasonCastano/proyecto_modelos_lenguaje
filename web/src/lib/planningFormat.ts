/**
 * Formato de cifras de planta para la consola (spec 026). Solo formatea: nunca calcula el plan.
 * Desde la spec 039 sigue el idioma activo: cifras con `i18n/format.ts` y palabras del diccionario «planning».
 */
import { getLanguage, messagesFor, type Language } from "../i18n";
import { formatNumber } from "../i18n/format";
import type { ProductName } from "./types";

export function fmt(value: number, decimals: 0 | 1 = 0, language: Language = getLanguage()): string {
  return formatNumber(value, language, { maximumFractionDigits: decimals });
}

/** Signo explícito con menos tipográfico: «+2,1» o «−320». */
export function signed(
  value: number,
  decimals: 0 | 1 = 0,
  language: Language = getLanguage(),
): string {
  const rounded = decimals ? Math.round(value * 10) / 10 : Math.round(value);
  if (rounded === 0) return "0";
  return `${rounded > 0 ? "+" : "−"}${fmt(Math.abs(rounded), decimals, language)}`;
}

export function millions(value: number, language: Language = getLanguage()): string {
  return messagesFor(language).planning.millions(fmt(value / 1_000_000, 0, language));
}

export function productLabel(product: ProductName, language: Language = getLanguage()): string {
  return messagesFor(language).planning.products[product];
}

export function areaLabel(area: string, language: Language = getLanguage()): string | undefined {
  return messagesFor(language).planning.areas[area];
}

export function scenarioLabel(field: string, language: Language = getLanguage()): string {
  return messagesFor(language).planning.scenarioLabels[field];
}

export const PRODUCT_UNIT: Record<ProductName, string> = {
  sugar: "t",
  ethanol: "L",
  power: "MWh",
};

/** Texto del escenario para «Explicar con el agente» (mismos parámetros que la consola). */
export function describeScenario(input: object, language: Language = getLanguage()): string {
  const t = messagesFor(language).planning.describe;
  const scenario = input as Record<string, unknown>;
  const parts: string[] = [];
  const pct = (key: string, label: string) => {
    const value = scenario[key];
    if (typeof value === "number") parts.push(t.pct(label, signed(value, 1, language)));
  };
  pct("cane_delta_pct", t.cane);
  if (typeof scenario.cane_quality === "number") {
    parts.push(t.quality(fmt(scenario.cane_quality, 1, language)));
  }
  pct("price_sugar_pct", t.sugarPrice);
  pct("price_ethanol_pct", t.ethanolPrice);
  pct("price_power_pct", t.powerPrice);
  if (typeof scenario.steam_limit === "number") {
    parts.push(t.steam(fmt(scenario.steam_limit, 0, language)));
  }
  if (scenario.prioritize === "power") parts.push(t.prioritizePower);
  return parts.length ? parts.join(", ") : t.empty;
}
