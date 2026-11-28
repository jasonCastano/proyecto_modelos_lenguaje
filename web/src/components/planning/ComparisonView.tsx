/** Diferencias contra el plan base (spec 026, FR-014): signos y palabras explícitos. */
import { messagesFor, useT } from "../../i18n";
import { fmt, millions, productLabel, signed } from "../../lib/planningFormat";
import type { PlanComparison } from "../../lib/types";

function commitmentChange(metBase: boolean, metScenario: boolean): string {
  const c = messagesFor().planning.comparison;
  if (metBase === metScenario) return c.noChange;
  return metScenario ? c.startsMeeting : c.stopsMeeting;
}

export function ComparisonView({ comparison }: { comparison: PlanComparison }) {
  const { base, scenario } = comparison;
  const p = useT().planning;
  const c = p.comparison;
  return (
    <section aria-labelledby="compare-title" className="comparison">
      <h2 className="panel-title" id="compare-title">
        {c.title}
      </h2>
      <div className="table-scroll">
        <table className="comparison__table">
          <caption className="visually-hidden">{c.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{c.colConcept}</th>
              <th scope="col">{c.colBase}</th>
              <th scope="col">{c.colScenario}</th>
              <th scope="col">{c.colDelta}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{c.caneToSugar}</th>
              <td className="type-data">{fmt(base.mix.x_s)} t</td>
              <td className="type-data">{fmt(scenario.mix.x_s)} t</td>
              <td className="type-data">
                {c.pointsToSugar(signed(comparison.mix_delta.sugar.points, 1))}
              </td>
            </tr>
            <tr>
              <th scope="row">{c.caneToEthanol}</th>
              <td className="type-data">{fmt(base.mix.x_e)} t</td>
              <td className="type-data">{fmt(scenario.mix.x_e)} t</td>
              <td className="type-data">
                {c.pointsToEthanol(signed(comparison.mix_delta.ethanol.points, 1))}
              </td>
            </tr>
            {comparison.products_delta.map((row) => (
              <tr key={row.product}>
                <th scope="row">{productLabel(row.product)}</th>
                <td className="type-data">
                  {fmt(row.base)} {row.unit}
                </td>
                <td className="type-data">
                  {fmt(row.scenario)} {row.unit}
                </td>
                <td className="type-data">
                  {signed(row.delta)} {row.unit}
                </td>
              </tr>
            ))}
            {comparison.commitments.map((row) => (
              <tr key={row.id}>
                <th scope="row">{c.commitmentOf(productLabel(row.product))}</th>
                <td>{row.met_base ? c.meets : c.missing(fmt(row.gap_base), row.unit)}</td>
                <td>{row.met_scenario ? c.meets : c.missing(fmt(row.gap_scenario), row.unit)}</td>
                <td>{commitmentChange(row.met_base, row.met_scenario)}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">{c.margin}</th>
              <td className="type-data">{millions(base.margin)}</td>
              <td className="type-data">{millions(scenario.margin)}</td>
              <td className="type-data">
                {signed(comparison.margin_delta / 1_000_000)} {p.millionWord}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
