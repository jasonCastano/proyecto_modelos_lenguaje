/**
 * Números y fechas con el formato del idioma (spec 039, FR-007): el valor no cambia, solo cómo se escribe.
 */
import { getLanguage, type Language } from "./index";

export const LOCALES: Record<Language, string> = { es: "es-CO", en: "en-US" };

export function formatNumber(
  value: number,
  language: Language = getLanguage(),
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(LOCALES[language], options).format(value);
}

export function formatDate(
  value: Date | string | number,
  language: Language = getLanguage(),
  options: Intl.DateTimeFormatOptions = { year: "numeric", month: "long", day: "numeric" },
): string {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat(LOCALES[language], options).format(date);
}
