import { messagesFor, useT, type Messages } from "../i18n";
import { agent } from "../i18n/messages/agent";
import type { PendingAction } from "../lib/types";

type QuickReplyLabels = Record<PendingAction["tool"], { approve: string; reject: string }>;

/** Etiquetas de consentimiento por acción en español (spec 018, contracts/ui-views.md). */
export const QUICK_REPLY_LABELS: QuickReplyLabels = agent.es.quick.labels;

/** Pregunta de Valer-IA para cada acción pendiente (en el idioma activo si no se indica otro). */
export function quickReplyQuestion(
  action: PendingAction,
  t: Messages["agent"]["quick"] = messagesFor().agent.quick,
): string {
  const name = typeof action.args?.name === "string" ? action.args.name : "";
  switch (action.tool) {
    case "remember_client":
      return t.rememberClient(name);
    case "save_profile":
      return t.saveProfile;
    case "save_preference":
      return t.savePreference;
    case "forget_memory":
      return t.forgetMemory;
    case "export_conversation":
      return t.exportConversation;
    default:
      return t.confirm;
  }
}

/** Respuestas rápidas de la vista normal (sin «editar»: el visitante decide sí o no). */
export function QuickReplies({
  action,
  busy,
  onDecide,
}: {
  action: PendingAction;
  busy: boolean;
  onDecide: (decision: "approve" | "reject") => void;
}) {
  const t = useT().agent.quick;
  const labels = (t.labels as QuickReplyLabels)[action.tool] ?? t.defaultLabels;
  return (
    <div className="quick-replies" data-testid="quick-replies">
      <p className="chat-question quick-replies-question">{quickReplyQuestion(action, t)}</p>
      <div className="quick-replies-buttons">
        <button className="btn btn-accent" disabled={busy} onClick={() => onDecide("approve")} type="button">
          {labels.approve}
        </button>
        <button className="btn btn-link" disabled={busy} onClick={() => onDecide("reject")} type="button">
          {labels.reject}
        </button>
      </div>
    </div>
  );
}
