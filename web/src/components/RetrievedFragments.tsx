import { useState } from "react";

import { useT } from "../i18n";
import type { RetrievalTrace } from "../lib/types";

interface RetrievedFragmentsProps {
  trace: RetrievalTrace | null | undefined;
  showMeta?: boolean;
}

export function RetrievedFragments({ trace, showMeta = true }: RetrievedFragmentsProps) {
  const e = useT().evidence;
  const [open, setOpen] = useState(false);

  if (!trace) {
    return null;
  }

  const used = trace.fragments.filter((fragment) => fragment.status === "used");
  const omitted = trace.fragments.filter((fragment) => fragment.status !== "used");

  return (
    <section
      className="fragments"
      data-testid="retrieved-fragments"
      aria-label={e.fragmentsLabel}
    >
      <div className="fragments-head">
        <span className="fragments-badge" data-testid="retrieval-mode">
          {e.retrievalMode(e.modes[trace.mode])}
        </span>
        {showMeta ? (
          <span className="fragments-meta">
            {e.fragmentsMeta(trace.candidates, trace.threshold.toFixed(2))}{" "}
            {trace.elapsed_ms.toFixed(0)} ms
          </span>
        ) : null}
      </div>

      {used.length === 0 ? (
        <p className="fragments-empty">{e.fragmentsEmpty}</p>
      ) : (
        <ol className="fragments-list">
          {used.map((fragment) => (
            <li key={fragment.unit_id}>
              <span className="fragment-score">{fragment.score.toFixed(2)}</span>
              {fragment.url ? (
                <a href={fragment.url} target="_blank" rel="noreferrer">
                  {fragment.title || fragment.unit_id}
                </a>
              ) : (
                <span>{fragment.title || fragment.unit_id}</span>
              )}
              <span className="fragment-origin">
                {e.origins[fragment.origin] ?? fragment.origin}
              </span>
            </li>
          ))}
        </ol>
      )}

      {omitted.length > 0 ? (
        <div className="fragments-omitted-block">
          <button
            className="btn btn-link"
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
          >
            {open ? e.hideOmitted(omitted.length) : e.showOmitted(omitted.length)}
          </button>
          {open ? (
            <ul className="fragments-omitted" data-testid="omitted-fragments">
              {omitted.map((fragment) => (
                <li key={`${fragment.unit_id}-${fragment.status}`}>
                  <span className="fragment-score">{fragment.score.toFixed(2)}</span>
                  <span>{fragment.title || fragment.unit_id}</span>
                  <span className="fragment-reason">{fragment.reason}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {trace.notes.length > 0 ? (
        <ul className="fragments-notes">
          {trace.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
