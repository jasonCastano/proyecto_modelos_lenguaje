import { useT, type Messages } from "../i18n";
import type { DictationControl } from "../lib/useDictation";

/**
 * Micrófono del chat (spec 023, contracts/ui.md).
 *
 * No aparece si el navegador no permite pedir el micrófono (contexto inseguro o sin
 * `getUserMedia`); aparece deshabilitado, con su motivo, si el servidor no tiene dictado.
 */

function statusText(dictation: DictationControl, t: Messages["agent"]["mic"]): string {
  if (dictation.message) return dictation.message.text;
  const fromState = t.states[dictation.state];
  if (fromState) return fromState;
  const status = dictation.status;
  if (status?.state === "loading") return t.preparing;
  if (status && !status.available) {
    return status.detail ?? t.unavailableNow;
  }
  if (dictation.handsfree) return t.handsfreeActive;
  return "";
}

export function MicButton({
  dictation,
  disabled = false,
}: {
  dictation: DictationControl;
  disabled?: boolean;
}) {
  const t = useT().agent.mic;
  if (!dictation.supported) return null;
  const { state, status, handsfree, level } = dictation;
  const unavailable = status !== null && !status.available;
  const recording = state === "listening" || (state === "speaking" && !handsfree);
  const label = recording ? t.stopTalking : t.talk;
  const text = statusText(dictation, t);
  const reason = unavailable ? (status?.detail ?? t.unavailable) : undefined;

  return (
    <div className="mic" data-state={state} data-testid="mic">
      <div className="mic-row">
        <button
          aria-label={label}
          aria-pressed={recording}
          className="mic-button"
          data-recording={recording ? "true" : "false"}
          data-testid="mic-button"
          disabled={unavailable || disabled || state === "processing" || state === "requesting"}
          onClick={() => dictation.toggle()}
          title={reason ?? label}
          type="button"
        >
          <span aria-hidden="true" className="mic-icon">
            {recording ? "■" : "🎙"}
          </span>
        </button>
        {state === "listening" ? (
          <div
            aria-label={t.level}
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={level}
            className="mic-level"
            data-testid="mic-level"
            role="meter"
          >
            <span className="mic-level-bar" style={{ width: `${level}%` }} />
          </div>
        ) : null}
        {state === "listening" && !handsfree ? (
          <button
            className="btn btn-link"
            data-testid="mic-cancel"
            onClick={() => dictation.cancel()}
            type="button"
          >
            {t.cancel}
          </button>
        ) : null}
        <button
          aria-checked={handsfree}
          className="mic-switch"
          data-testid="mic-handsfree"
          disabled={unavailable || disabled}
          onClick={() => dictation.setHandsfree(!handsfree)}
          role="switch"
          type="button"
        >
          {t.handsfree}
        </button>
      </div>
      <p
        aria-live="polite"
        className="mic-status"
        data-kind={dictation.message ? "error" : "info"}
        data-testid="mic-status"
      >
        {text}
      </p>
      {status?.privacy ? (
        <p className="mic-privacy" data-testid="mic-privacy">
          {status.privacy}
        </p>
      ) : null}
    </div>
  );
}
