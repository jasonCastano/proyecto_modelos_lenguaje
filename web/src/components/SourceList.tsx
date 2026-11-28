import type { Citation } from "../lib/types";
import { useT } from "../i18n";
import { citationLocation } from "../lib/format";

export function SourceList({ citations }: { citations: Citation[] }) {
  const t = useT();
  if (citations.length === 0) {
    return null;
  }
  return (
    <div className="sources" data-testid="source-list">
      <h4>{t.agent.sources.listTitle}</h4>
      <ul className="source-list">
        {citations.map((citation) => (
          <li className="source" key={`${citation.label}-${citation.url}`}>
            <a href={citation.url} target="_blank" rel="noreferrer noopener">
              <span className="source-label">[{citation.label}]</span> {citation.title}
            </a>
            <small>
              {citationLocation(citation)} · {citation.authority.replace("_", " ")}
            </small>
          </li>
        ))}
      </ul>
    </div>
  );
}
