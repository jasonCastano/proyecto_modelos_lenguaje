/**
 * Memoria de largo plazo visible y borrable (spec 026, FR-008). «Borrar mi memoria» pide la misma
 * acción con aprobación que el chat: no se borra nada hasta que respondas «Sí» en la conversación.
 */
import { useT } from "../../i18n";
import type { MemoryItem, ProfileItem } from "../../lib/types";

interface MemoryPanelProps {
  preferences: MemoryItem[];
  profile: ProfileItem[];
  canForget: boolean;
  requested: boolean;
  onForget: () => void;
}

export function MemoryPanel({ preferences, profile, canForget, requested, onForget }: MemoryPanelProps) {
  const t = useT().agent.memory;
  const empty = preferences.length === 0 && profile.length === 0;
  return (
    <section aria-labelledby="memory-title" className="side-panel">
      <h2 className="panel-title" id="memory-title">
        {t.title}
      </h2>
      {empty ? (
        <p className="side-panel__empty">{t.empty}</p>
      ) : (
        <dl className="memory-list">
          {profile.map((item) => (
            <div key={item.key}>
              <dt>{t.profile[item.key] ?? item.key}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
          {preferences.map((item) => (
            <div key={item.key}>
              <dt>{t.preferences[item.key] ?? item.key}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {!empty ? (
        <button
          className="action action--quiet"
          disabled={!canForget || requested}
          onClick={onForget}
          type="button"
        >
          {t.forget}
        </button>
      ) : null}
      {requested ? (
        <p className="side-panel__note" role="status">
          {t.confirm}
        </p>
      ) : null}
    </section>
  );
}
