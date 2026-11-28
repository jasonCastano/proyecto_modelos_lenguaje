import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ApprovalCard } from "../components/ApprovalCard";
import { QuickReplies } from "../components/QuickReplies";
import { setLanguage } from "../i18n";
import type { PendingAction } from "../lib/types";

const action: PendingAction = {
  action_id: "act_01",
  tool: "save_preference",
  args: { key: "response_format", value: "viñetas" },
  proposed_at: "2026-11-11T10:00:00Z",
};

describe("ApprovalCard", () => {
  it("muestra la acción propuesta y aprueba sin cambios", async () => {
    const onDecide = vi.fn();
    const user = userEvent.setup();
    render(<ApprovalCard action={action} onDecide={onDecide} />);

    expect(screen.getByRole("alertdialog")).toHaveTextContent("Guardar una preferencia");
    expect(screen.getByLabelText("Valor")).toHaveValue("viñetas");
    await user.click(screen.getByRole("button", { name: "Aprobar" }));

    expect(onDecide).toHaveBeenCalledWith("approve");
  });

  it("envía los argumentos editados como edit", async () => {
    const onDecide = vi.fn();
    const user = userEvent.setup();
    render(<ApprovalCard action={action} onDecide={onDecide} />);

    const value = screen.getByLabelText("Valor");
    await user.clear(value);
    await user.type(value, "breve");
    await user.click(screen.getByRole("button", { name: "Aprobar con cambios" }));

    expect(onDecide).toHaveBeenCalledWith("edit", { key: "response_format", value: "breve" });
  });

  it("rechaza la acción", async () => {
    const onDecide = vi.fn();
    const user = userEvent.setup();
    render(<ApprovalCard action={{ ...action, tool: "forget_memory", args: {} }} onDecide={onDecide} />);

    expect(screen.getByRole("alertdialog")).toHaveTextContent("Olvidar tus preferencias");
    await user.click(screen.getByRole("button", { name: "Rechazar" }));

    expect(onDecide).toHaveBeenCalledWith("reject");
  });
});

describe("Aprobaciones en inglés (spec 039)", () => {
  it("la tarjeta y las respuestas rápidas usan el inglés; la decisión no cambia", async () => {
    setLanguage("en");
    const onDecide = vi.fn();
    const user = userEvent.setup();
    const { unmount } = render(<ApprovalCard action={action} onDecide={onDecide} />);
    expect(screen.getByRole("alertdialog")).toHaveTextContent("Save a preference");
    expect(screen.getByLabelText("Value")).toHaveValue("viñetas");
    await user.click(screen.getByRole("button", { name: "Approve" }));
    expect(onDecide).toHaveBeenCalledWith("approve");
    unmount();

    const remember: PendingAction = { ...action, tool: "remember_client", args: { name: "Ana" } };
    render(<QuickReplies action={remember} busy={false} onDecide={onDecide} />);
    expect(screen.getByText("Thank you, Ana. Do you want me to remember you on your next visits?")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "No, thanks" }));
    expect(onDecide).toHaveBeenLastCalledWith("reject");
    expect(screen.getByRole("button", { name: "Yes, remember me" })).toBeInTheDocument();
  });
});
