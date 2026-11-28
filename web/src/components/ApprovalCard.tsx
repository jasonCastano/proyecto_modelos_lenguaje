import { useState } from "react";

import { useT } from "../i18n";
import type { PendingAction } from "../lib/types";

type Decision = "approve" | "edit" | "reject";

interface ApprovalCardProps {
  action: PendingAction;
  busy?: boolean;
  onDecide: (decision: Decision, args?: Record<string, unknown>) => void;
}

export function ApprovalCard({ action, busy = false, onDecide }: ApprovalCardProps) {
  const t = useT().agent.approval;
  const [args, setArgs] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(action.args).map(([key, value]) => [key, String(value)])),
  );
  const edited = Object.entries(args).some(([key, value]) => String(action.args[key]) !== value);
  const keys = Object.keys(args);

  return (
    <section
      className="approval-card"
      data-testid="approval-card"
      role="alertdialog"
      aria-labelledby="approval-title"
    >
      <p className="console-kicker">{t.kicker}</p>
      <h3 id="approval-title">{t.tools[action.tool]}</h3>
      <p className="fragments-meta">{t.intro}</p>
      {keys.length > 0 ? (
        <div className="approval-args">
          {keys.map((key) => (
            <div className="field" key={key}>
              <label htmlFor={`approval-${key}`}>{t.args[key] ?? key}</label>
              <input
                className="select-input"
                id={`approval-${key}`}
                onChange={(event) => setArgs((current) => ({ ...current, [key]: event.target.value }))}
                value={args[key]}
              />
            </div>
          ))}
        </div>
      ) : null}
      <div className="answer-actions">
        <button
          className="btn btn-accent"
          disabled={busy}
          onClick={() => (edited ? onDecide("edit", args) : onDecide("approve"))}
          type="button"
        >
          {edited ? t.approveEdited : t.approve}
        </button>
        <button
          className="btn btn-secondary"
          disabled={busy}
          onClick={() => onDecide("reject")}
          type="button"
        >
          {t.reject}
        </button>
      </div>
    </section>
  );
}
