/** Evaluaciones publicadas (spec 026, FR-023): la cifra honesta, también las que no cumplen. */
import { useT, type Messages } from "../../i18n";
import type { PublishedEvaluation } from "../../lib/types";

const REPO = "https://github.com/jasonCastano/proyecto_modelos_lenguaje/blob/main/";

function verdict(
  meets: PublishedEvaluation["meets"],
  e: Messages["evidence"],
): { key: string; text: string } {
  if (meets === "partial") return { key: "partial", text: e.verdictPartial };
  return meets ? { key: "yes", text: e.verdictYes } : { key: "no", text: e.verdictNo };
}

export function EvaluationsTable({ evaluations }: { evaluations: PublishedEvaluation[] }) {
  const e = useT().evidence;
  return (
    <section aria-labelledby="evaluations-title" className="evaluations">
      <h2 className="panel-title" id="evaluations-title">
        {e.evaluationsTitle}
      </h2>
      <div className="table-scroll">
        <table className="evaluations__table">
          <caption className="visually-hidden">{e.evaluationsCaption}</caption>
          <thead>
            <tr>
              <th scope="col">{e.colEvaluation}</th>
              <th scope="col">{e.colResult}</th>
              <th scope="col">{e.colTarget}</th>
              <th scope="col">{e.colState}</th>
              <th scope="col">{e.colDate}</th>
            </tr>
          </thead>
          <tbody>
            {evaluations.map((row) => {
              const state = verdict(row.meets, e);
              return (
                <tr key={row.id}>
                  <th scope="row">
                    <a href={`${REPO}${row.report}`} rel="noreferrer" target="_blank">
                      {row.name}
                    </a>
                    {row.note ? <span className="evaluations__note">{row.note}</span> : null}
                  </th>
                  <td className="type-data">{row.value}</td>
                  <td className="type-data">{row.target}</td>
                  <td>
                    <span className="verdict" data-verdict={state.key}>
                      {state.text}
                    </span>
                  </td>
                  <td className="type-data">{row.date}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
