/**
 * Idioma de la plataforma (spec 039, contracts/i18n-web.md). Español predeterminado e inglés americano.
 *
 * El idioma vive en un almacén del módulo (como el enrutador), así que lo leen igual los componentes
 * (`useT()`, `useLanguage()`) y el código fuera de React (`getLanguage()`, `messagesFor()`). Se resuelve en este
 * orden (research R2): `?lang=` del enlace → lo guardado en `localStorage` → el idioma del navegador → español.
 * Al cambiarlo se guarda, se refleja en `?lang=` y en `<html lang>`, sin recargar.
 */
import { useSyncExternalStore } from "react";

import { messages, type Messages } from "./messages";

export type Language = "es" | "en";

export const LANGUAGES: readonly Language[] = ["es", "en"];
export const LANGUAGE_STORAGE_KEY = "valeria.lang";
export const LANGUAGE_PARAM = "lang";

function parse(value: string | null | undefined): Language | null {
  return value === "es" || value === "en" ? value : null;
}

function fromUrl(): Language | null {
  try {
    return parse(new URLSearchParams(window.location.search).get(LANGUAGE_PARAM));
  } catch {
    return null;
  }
}

function fromStorage(): Language | null {
  try {
    return parse(window.localStorage.getItem(LANGUAGE_STORAGE_KEY));
  } catch {
    return null;
  }
}

function fromNavigator(): Language | null {
  const nav = typeof navigator === "undefined" ? undefined : navigator;
  const first = nav?.languages?.[0] ?? nav?.language ?? "";
  if (!first) return null;
  return first.toLowerCase().startsWith("en") ? "en" : "es";
}

/** Idioma inicial: enlace, luego lo guardado, luego el navegador; si nada aplica, español. */
export function resolveInitialLanguage(): Language {
  return fromUrl() ?? fromStorage() ?? fromNavigator() ?? "es";
}

const listeners = new Set<() => void>();
let current: Language | null = null;

function save(language: Language): void {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Sin almacenamiento (modo privado): el idioma dura lo que dure la pestaña.
  }
}

function applyDocument(language: Language): void {
  if (typeof document !== "undefined") document.documentElement.lang = language;
}

function writeUrl(language: Language): void {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set(LANGUAGE_PARAM, language);
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  } catch {
    // jsdom o navegadores sin History API
  }
}

export function getLanguage(): Language {
  if (current === null) {
    current = resolveInitialLanguage();
    // Un enlace con ?lang= cuenta como elección: se recuerda para la próxima visita.
    if (fromUrl()) save(current);
    applyDocument(current);
  }
  return current;
}

export function setLanguage(language: Language): void {
  current = language;
  save(language);
  writeUrl(language);
  applyDocument(language);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Solo para pruebas: olvida el idioma resuelto para que la siguiente lectura lo vuelva a resolver. */
export function resetLanguage(): void {
  current = null;
}

export function useLanguage(): { language: Language; setLanguage: (language: Language) => void } {
  const language = useSyncExternalStore(subscribe, getLanguage, getLanguage);
  return { language, setLanguage };
}

/** Textos del idioma activo; el componente se vuelve a pintar al cambiar de idioma. */
export function useT(): Messages {
  return messages[useLanguage().language];
}

/** Textos de un idioma, para el código fuera de React (mensajes de error del cliente, formatos). */
export function messagesFor(language: Language = getLanguage()): Messages {
  return messages[language];
}

export type { Messages };
