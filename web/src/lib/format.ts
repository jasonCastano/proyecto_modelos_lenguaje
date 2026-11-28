/**
 * Formatos y etiquetas compartidos (spec 039): siguen el idioma activo. Los números usan el formato del idioma
 * (es-CO o en-US) sin cambiar su valor.
 */
import { formatNumber as formatLocalNumber } from "../i18n/format";
import { messagesFor } from "../i18n";
import type { Citation } from "./types";

export function formatNumber(value: number): string {
  return formatLocalNumber(value);
}

export function formatMetricValue(value: number): string {
  return formatLocalNumber(value);
}

export function citationLocation(citation: Citation): string {
  const t = messagesFor().shell;
  const section = citation.section_path.length
    ? t.citationSection(citation.section_path.join(" > "))
    : t.citationNoSection;
  const page = citation.page ? t.citationPage(citation.page) : "";
  const time = citation.time_start !== null && citation.time_start !== undefined
    ? `, ${Math.round(citation.time_start)} s`
    : "";
  return `${section}${page}${time}`;
}

export function statusLabel(status: string): string {
  return messagesFor().shell.status[status] ?? status;
}
