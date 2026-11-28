import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { setLanguage } from "../i18n";
import * as planningApi from "../lib/planning";
import { resetPlatform, usePlatform } from "../lib/platform";
import { Planning } from "../pages/Planning";
import { comparison, plan, snapshot } from "./planningFixtures";

beforeEach(() => {
  window.sessionStorage.clear();
  window.history.replaceState(null, "", "/planificacion");
  resetPlatform();
});

afterEach(() => {
  vi.restoreAllMocks();
});

function Probe() {
  const { audience, outbox } = usePlatform();
  return (
    <output data-testid="probe">
      {audience}|{outbox?.text ?? ""}
    </output>
  );
}

describe("Planning (spec 026, T030; spec 027)", () => {
  it("abre sin pedir acceso, sin aviso de bloqueo y fija el perfil planificador", async () => {
    const access = vi.spyOn(planningApi, "getAccess");
    vi.spyOn(planningApi, "getState").mockResolvedValue(snapshot);
    vi.spyOn(planningApi, "postPlan").mockResolvedValue(plan);
    render(
      <>
        <Planning />
        <Probe />
      </>,
    );
    expect(await screen.findByTestId("cane-flow")).toBeInTheDocument();
    expect(access).not.toHaveBeenCalled();
    expect(screen.queryByTestId("planner-gate")).not.toBeInTheDocument();
    expect(screen.getByTestId("probe").textContent?.startsWith("planificador|")).toBe(true);
  });

  it("calcula, compara y lleva la explicación al agente", async () => {
    vi.spyOn(planningApi, "getState").mockResolvedValue(snapshot);
    const postPlan = vi.spyOn(planningApi, "postPlan").mockResolvedValue(plan);
    const postCompare = vi.spyOn(planningApi, "postCompare").mockResolvedValue(comparison);
    render(
      <>
        <Planning />
        <Probe />
      </>,
    );
    expect(await screen.findByTestId("cane-flow")).toBeInTheDocument();
    expect(postPlan).toHaveBeenCalledWith({});
    expect(screen.getByText("Datos sintéticos de demostración", { selector: ".synthetic-tag" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Comparar con el plan base" }));
    expect(postCompare).toHaveBeenCalled();
    expect(await screen.findByRole("heading", { name: "Frente al plan base" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Explicar con el agente" }));
    expect(window.location.pathname).toBe("/agente");
    const probe = screen.getByTestId("probe").textContent ?? "";
    expect(probe.startsWith("planificador|Explica el plan recomendado")).toBe(true);
    expect(probe).toContain(plan.plan_id);
  });

  it("en inglés traduce la consola, formatea las cifras en en-US y mantiene el aviso sintético", async () => {
    vi.spyOn(planningApi, "getState").mockResolvedValue(snapshot);
    vi.spyOn(planningApi, "postPlan").mockResolvedValue(plan);
    const postCompare = vi.spyOn(planningApi, "postCompare").mockResolvedValue(comparison);
    act(() => setLanguage("en"));
    render(
      <>
        <Planning />
        <Probe />
      </>,
    );
    expect(await screen.findByTestId("cane-flow")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Production planning" })).toBeInTheDocument();
    expect(screen.getByText("Synthetic demo data", { selector: ".synthetic-tag" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Recommended plan" })).toBeInTheDocument();
    expect(screen.getByRole("spinbutton", { name: /Available sugarcane/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Commitment ledger" })).toBeInTheDocument();
    // Mismo valor, formato en-US: 54.140 t en español se escribe 54,140 t.
    expect(screen.getByText("54,140 t")).toBeInTheDocument();
    expect(screen.getByText("COP 6,254 million")).toBeInTheDocument();
    const figure = screen.getByRole("img", { name: /Sugarcane split, week 2026-W48/ });
    expect(figure.querySelector("desc")?.textContent).toContain("39,513 t");

    await userEvent.click(screen.getByRole("button", { name: "Compare with the base plan" }));
    expect(postCompare).toHaveBeenCalled();
    expect(await screen.findByRole("heading", { name: "Compared with the base plan" })).toBeInTheDocument();
    expect(screen.getByText("−4.1 points to sugar")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Explain with the agent" }));
    const probe = screen.getByTestId("probe").textContent ?? "";
    expect(probe.startsWith("planificador|Explain the recommended plan for this scenario:")).toBe(true);
  });
});
