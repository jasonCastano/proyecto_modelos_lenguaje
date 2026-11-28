import { useT } from "../i18n";
import type { HealthStatus, Mode } from "../lib/types";

interface DemoBannerProps {
  health: HealthStatus | null;
  mode: Mode;
  onEnableDemo: () => void;
  onUseReal: () => void;
}

export function DemoBanner(props: DemoBannerProps) {
  const t = useT().agent.banner;
  const banner = <ModeBanner {...props} />;
  if (!props.health?.adversarial_corpus) return banner;
  return (
    <>
      <div
        className="demo-banner"
        data-kind="warning"
        data-testid="adversarial-banner"
        role="status"
      >
        <span>{t.adversarial}</span>
      </div>
      {banner}
    </>
  );
}

function ModeBanner({ health, mode, onEnableDemo, onUseReal }: DemoBannerProps) {
  const t = useT().agent.banner;
  if (mode === "demo") {
    return (
      <div className="demo-banner" data-testid="demo-banner" role="status">
        <span>{t.demo}</span>
        <button className="btn btn-secondary" onClick={onUseReal} type="button">
          {t.backToReal}
        </button>
      </div>
    );
  }

  if (health && !health.configured) {
    return (
      <div className="demo-banner" data-kind="warning" data-testid="demo-banner" role="status">
        <span>{t.missingKey}</span>
        <button className="btn btn-accent" onClick={onEnableDemo} type="button">
          {t.useDemo}
        </button>
      </div>
    );
  }

  if (health && !health.ok) {
    return (
      <div className="demo-banner" data-kind="warning" data-testid="demo-banner" role="status">
        <span>{health.detail ?? t.providerDown}</span>
        <button className="btn btn-accent" onClick={onEnableDemo} type="button">
          {t.useDemo}
        </button>
      </div>
    );
  }

  return null;
}
