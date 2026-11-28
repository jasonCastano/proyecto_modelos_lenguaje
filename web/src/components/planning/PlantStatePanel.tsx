/** Estado de planta de la semana (spec 026, FR-011): capacidades, caña e inventarios sintéticos. */
import { useT } from "../../i18n";
import { areaLabel, fmt } from "../../lib/planningFormat";
import type { PlantSnapshot } from "../../lib/types";

export function PlantStatePanel({ snapshot }: { snapshot: PlantSnapshot }) {
  const t = useT().planning.plant;
  return (
    <section aria-labelledby="plant-title" className="plant-panel">
      <h2 className="panel-title" id="plant-title">
        {t.title}
      </h2>
      <p className="plant-panel__meta">
        {t.meta(snapshot.week, snapshot.data_version, snapshot.label)}
      </p>
      <dl className="plant-panel__cane">
        <div>
          <dt>{t.caneAvailable}</dt>
          <dd className="type-data">{fmt(snapshot.cane_available)} t</dd>
        </div>
        <div>
          <dt>{t.quality}</dt>
          <dd className="type-data">{fmt(snapshot.cane_quality, 1)} pol</dd>
        </div>
      </dl>
      <ul className="capacity-list">
        {snapshot.capacities.map((capacity) => {
          const percent = Math.round(capacity.factor * 100);
          return (
            <li className="capacity" key={capacity.area}>
              <span className="capacity__name">
                {t.capacity(areaLabel(capacity.area) ?? capacity.area, percent)}
              </span>
              <span className="capacity__value type-data">
                {fmt(capacity.effective)} {capacity.unit}
              </span>
              <span aria-hidden="true" className="capacity__bar">
                <span style={{ inlineSize: `${Math.min(percent, 100)}%` }} />
              </span>
            </li>
          );
        })}
      </ul>
      <dl className="plant-panel__inventory">
        {Object.entries(snapshot.inventories).map(([key, value]) => (
          <div key={key}>
            <dt>{t.inventory[key] ?? key}</dt>
            <dd className="type-data">{fmt(value)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
