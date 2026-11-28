/**
 * Idioma de la plataforma (spec 039, contracts/i18n-web.md, research R2).
 */
import { afterEach, describe, expect, it } from "vitest";
import { act, render, screen } from "@testing-library/react";

import {
  getLanguage,
  LANGUAGE_STORAGE_KEY,
  resetLanguage,
  resolveInitialLanguage,
  setLanguage,
  useLanguage,
} from "../i18n";
import { formatDate, formatNumber } from "../i18n/format";
import { messages } from "../i18n/messages";
import { Link, navigate } from "../lib/router";

function setNavigator(languages: string[]) {
  Object.defineProperty(window.navigator, "languages", { configurable: true, value: languages });
  Object.defineProperty(window.navigator, "language", { configurable: true, value: languages[0] ?? "" });
}

afterEach(() => {
  setNavigator(["es-CO", "es"]);
  window.history.replaceState(null, "", "/");
});

describe("resolución del idioma (R2)", () => {
  it("el enlace manda: ?lang=en gana a lo guardado y al navegador", () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, "es");
    window.history.replaceState(null, "", "/?lang=en");
    expect(resolveInitialLanguage()).toBe("en");
  });

  it("sin enlace, usa lo guardado", () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, "en");
    expect(resolveInitialLanguage()).toBe("en");
  });

  it("primera visita: inglés si el navegador está en inglés; si no, español", () => {
    setNavigator(["en-US", "en"]);
    expect(resolveInitialLanguage()).toBe("en");
    setNavigator(["fr-FR"]);
    expect(resolveInitialLanguage()).toBe("es");
  });

  it("un valor desconocido se ignora", () => {
    window.history.replaceState(null, "", "/?lang=fr");
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, "xx");
    expect(resolveInitialLanguage()).toBe("es");
  });

  it("un ?lang= del enlace se recuerda para la próxima visita", () => {
    window.history.replaceState(null, "", "/?lang=en");
    expect(getLanguage()).toBe("en");
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("en");
    expect(document.documentElement.lang).toBe("en");
  });
});

describe("cambiar de idioma", () => {
  function Probe() {
    const { language } = useLanguage();
    return <p>{language}</p>;
  }

  it("guarda, actualiza ?lang= y <html lang> y vuelve a pintar sin recargar", () => {
    window.history.replaceState(null, "", "/whatsapp");
    render(<Probe />);
    expect(screen.getByText("es")).toBeInTheDocument();
    act(() => setLanguage("en"));
    expect(screen.getByText("en")).toBeInTheDocument();
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("en");
    expect(window.location.pathname).toBe("/whatsapp");
    expect(window.location.search).toBe("?lang=en");
    expect(document.documentElement.lang).toBe("en");
  });

  it("los dos diccionarios tienen las mismas áreas", () => {
    expect(Object.keys(messages.en).sort()).toEqual(Object.keys(messages.es).sort());
  });
});

describe("formatos (FR-007)", () => {
  it("números con el formato de cada idioma, mismo valor", () => {
    expect(formatNumber(1234.5, "en")).toBe("1,234.5");
    expect(formatNumber(1234.5, "es")).toMatch(/^1\.234,5$/);
  });

  it("fechas con el formato de cada idioma", () => {
    const date = new Date(2026, 10, 28);
    expect(formatDate(date, "en")).toBe("November 28, 2026");
    expect(formatDate(date, "es")).toMatch(/28 de noviembre de 2026/);
  });
});

describe("el idioma se conserva al navegar", () => {
  it("Link y navigate mantienen ?lang= si está en la URL", () => {
    window.history.replaceState(null, "", "/?lang=en");
    resetLanguage();
    render(<Link to="/agente">Agente</Link>);
    expect(screen.getByRole("link", { name: "Agente" })).toHaveAttribute("href", "/agente?lang=en");
    act(() => navigate("/whatsapp"));
    expect(`${window.location.pathname}${window.location.search}`).toBe("/whatsapp?lang=en");
  });

  it("sin ?lang= en la URL, los enlaces quedan como hoy", () => {
    render(<Link to="/agente">Agente</Link>);
    expect(screen.getByRole("link", { name: "Agente" })).toHaveAttribute("href", "/agente");
  });
});
