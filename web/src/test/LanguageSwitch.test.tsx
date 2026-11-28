/**
 * Selector de idioma (spec 039, contracts/i18n-web.md, US1).
 */
import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("../pages/Home", () => ({ Home: () => <h1>Home</h1> }));
vi.mock("../lib/api", () => ({
  getVersion: vi.fn().mockResolvedValue({ commit: "abc1234", web: "ok", web_build: "0123456789ab" }),
  health: vi.fn().mockResolvedValue({
    ok: true,
    provider: "deepseek",
    model: "deepseek-flash",
    configured: true,
    demo_available: true,
  }),
}));
vi.mock("../lib/planning", () => ({ getAccess: vi.fn() }));

const { default: App } = await import("../App");

function navLabels(): string[] {
  const nav = screen.getByRole("navigation", { name: /Áreas de la plataforma|Platform areas/ });
  return within(nav)
    .getAllByRole("link")
    .map((link) => link.textContent?.trim() ?? "");
}

describe("Selector de idioma (US1)", () => {
  it("tiene dos opciones accesibles y marca la activa", () => {
    render(<App />);
    const group = screen.getAllByTestId("language-switch")[0];
    expect(group).toHaveAttribute("role", "group");
    expect(group).toHaveAttribute("aria-label", "Idioma / Language");
    const es = within(group).getByRole("button", { name: "Español" });
    const en = within(group).getByRole("button", { name: "English" });
    expect(es).toHaveAttribute("lang", "es");
    expect(es).toHaveTextContent("ES");
    expect(en).toHaveAttribute("lang", "en");
    expect(es).toHaveAttribute("aria-pressed", "true");
    expect(en).toHaveAttribute("aria-pressed", "false");
  });

  it("un clic cambia la navegación a inglés sin recargar, y otro la devuelve a español", async () => {
    render(<App />);
    expect(navLabels()).toEqual(["Entrada", "Agente", "Planificación", "Evidencia", "WhatsApp"]);
    const group = screen.getAllByTestId("language-switch")[0];
    await userEvent.click(within(group).getByRole("button", { name: "English" }));
    expect(navLabels()).toEqual(["Home", "Agent", "Planning", "Evidence", "WhatsApp"]);
    expect(document.documentElement.lang).toBe("en");
    expect(document.title).toBe("Valer-IA · Manuelita's AI agent platform");
    expect(screen.getByText(/Not an official Manuelita channel/)).toBeInTheDocument();
    await userEvent.click(within(group).getByRole("button", { name: "Español" }));
    expect(navLabels()).toEqual(["Entrada", "Agente", "Planificación", "Evidencia", "WhatsApp"]);
    expect(document.documentElement.lang).toBe("es");
  });
});
