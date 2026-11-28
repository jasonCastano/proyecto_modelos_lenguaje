import { useT } from "../i18n";

export function LimitsNote() {
  const e = useT().evidence;
  return (
    <section className="limits" data-testid="limits-note" aria-labelledby="limits-title">
      <div className="limits-inner">
        <div>
          <p className="section-label">{e.limitsLabel}</p>
          <h2 id="limits-title">{e.limitsTitle}</h2>
        </div>
        <div>
          <p>{e.limitsBody}</p>
          <p>{e.limitsRights}</p>
        </div>
      </div>
    </section>
  );
}
