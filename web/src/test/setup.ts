import "@testing-library/jest-dom/vitest";

// jsdom no implementa la reproducción de medios: el video pitch de la entrada (spec 028) la llama al
// montar. Cada prueba puede redefinirlas para observarlas.
Object.defineProperty(HTMLMediaElement.prototype, "play", {
  configurable: true,
  value: () => Promise.resolve(),
});
Object.defineProperty(HTMLMediaElement.prototype, "pause", { configurable: true, value: () => {} });

// Spec 039: jsdom dice que el navegador está en inglés («en-US»), y la web usaría el inglés en la primera visita.
// Las pruebas existentes son en español: se fija «es-CO» y se olvida el idioma entre pruebas. Las pruebas en
// inglés lo eligen de forma explícita con setLanguage("en") o ?lang=en.
import { beforeEach } from "vitest";
import { resetLanguage } from "../i18n";

Object.defineProperty(window.navigator, "languages", { configurable: true, value: ["es-CO", "es"] });
Object.defineProperty(window.navigator, "language", { configurable: true, value: "es-CO" });

beforeEach(() => {
  try {
    window.localStorage.removeItem("valeria.lang");
  } catch {
    // sin almacenamiento
  }
  resetLanguage();
  document.documentElement.lang = "es";
});
