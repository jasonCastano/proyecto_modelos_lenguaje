import { useT } from "../i18n";
import type { VoiceControl } from "../lib/useVoice";

/** Controles de la voz del agente (spec 016, contracts/ui-voice.md). */
export function VoiceControls({ voice, showUnavailable }: { voice: VoiceControl; showUnavailable: boolean }) {
  const t = useT().agent.voice;
  const active = voice.available && !voice.muted;
  return (
    <div className="voice-controls" data-testid="voice-controls">
      <button
        aria-pressed={active}
        className="btn btn-link"
        data-testid="voice-toggle"
        disabled={!voice.available}
        onClick={voice.toggleMuted}
        title={active ? t.mute : t.unmute}
        type="button"
      >
        {active ? t.on : t.off}
      </button>
      {voice.speaking ? (
        <>
          <button className="btn btn-link" data-testid="voice-stop" onClick={voice.stop} type="button">
            {t.stop}
          </button>
          <span aria-live="polite" className="fragments-meta" data-testid="voice-speaking">
            {t.reading}
          </span>
        </>
      ) : null}
      {voice.blocked && active ? (
        <button className="btn btn-link" data-testid="voice-resume" onClick={voice.resume} type="button">
          {t.resume}
        </button>
      ) : null}
      {showUnavailable && !voice.available && voice.detail ? (
        <span className="fragments-meta" data-testid="voice-unavailable" role="note">
          {t.unavailable(voice.detail.replace(/\.$/, ""))}
        </span>
      ) : null}
    </div>
  );
}
