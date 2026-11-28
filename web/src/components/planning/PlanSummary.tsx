/** Lo que limita el plan, las alternativas y los supuestos (spec 026, FR-013). Sin cálculos propios. */
import { useT } from "../../i18n";
import { fmt, millions, signed } from "../../lib/planningFormat";
import type { PlanResponse } from "../../lib/types";

export function PlanSummary({ plan }: { plan: PlanResponse }) {
  const binding = plan.binding;
  const optimal = plan.status === "optimal";
  const p = useT().planning;
  const s = p.summary;
  return (
    <section aria-labelledby="summary-title" className="plan-summary">
      <h2 className="panel-title" id="summary-title">
        {optimal ? s.whyTitle : s.missingTitle}
      </h2>
      {optimal ? (
        <p className="plan-summary__margin">
          {s.weekMargin}
          <strong className="type-data">{millions(plan.margin)}</strong>
        </p>
      ) : (
        <ul className="plan-summary__shortfalls">
          {plan.shortfalls.map((item) => (
            <li key={item.commitment_id}>
              {s.shortfall(item.commitment_id)}
              <span className="type-data">
                {fmt(item.missing)} {item.unit}
              </span>
            </li>
          ))}
        </ul>
      )}
      {binding ? (
        <p className="plan-summary__binding">
          {s.bindingLead}
          <strong>{binding.constraint}</strong>
          {s.bindingValue}
          <span className="type-data">{fmt(binding.dual)}</span> {binding.unit}.
        </p>
      ) : null}
      {plan.alternatives.length ? (
        <ul className="plan-summary__alternatives">
          {plan.alternatives.map((alternative) => (
            <li key={alternative.name}>
              {s.alternative(alternative.name)}
              <span className="type-data">{millions(alternative.margin)}</span> (
              <span className="type-data">
                {signed(alternative.delta_vs_best / 1_000_000)} {p.millionWord}
              </span>
              )
              {alternative.violations?.length ? s.violations(alternative.violations.join(", ")) : ""}.
            </li>
          ))}
        </ul>
      ) : null}
      <details className="plan-summary__assumptions">
        <summary>{s.assumptions}</summary>
        <ul>
          {plan.assumptions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </details>
      <p className="plan-summary__decision">
        {plan.decision_phrase ?? s.decisionPhrase}{" "}
        <span className="type-data">plan_id {plan.plan_id}</span>
      </p>
    </section>
  );
}
