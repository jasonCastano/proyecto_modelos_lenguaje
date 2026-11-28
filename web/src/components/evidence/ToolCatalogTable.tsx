/** Catálogo de herramientas (spec 026, FR-020): tabla densa con filtros por tipo y perfil. */
import { useState } from "react";

import { useT } from "../../i18n";
import { audienceLabel, AUDIENCES } from "../../lib/platform";
import type { ToolEvidence } from "../../lib/types";

type KindFilter = "all" | "read" | "write";

export function ToolCatalogTable({ tools }: { tools: ToolEvidence[] }) {
  const e = useT().evidence;
  const [kind, setKind] = useState<KindFilter>("all");
  const [profile, setProfile] = useState("all");
  const visible = tools.filter(
    (tool) =>
      (kind === "all" || tool.kind === kind) && (profile === "all" || tool.profiles.includes(profile)),
  );
  return (
    <section aria-labelledby="catalog-title" className="catalog">
      <h2 className="panel-title" id="catalog-title">
        {e.toolsTitle(tools.length)}
      </h2>
      <div className="catalog__filters">
        <label>
          {e.kindLabel}
          <select onChange={(event) => setKind(event.target.value as KindFilter)} value={kind}>
            <option value="all">{e.kindAll}</option>
            <option value="read">{e.kindRead}</option>
            <option value="write">{e.kindWrite}</option>
          </select>
        </label>
        <label>
          {e.profileLabel}
          <select onChange={(event) => setProfile(event.target.value)} value={profile}>
            <option value="all">{e.profileAll}</option>
            {AUDIENCES.map((item) => (
              <option key={item.key} value={item.key}>
                {audienceLabel(item.key)}
              </option>
            ))}
          </select>
        </label>
        <p className="catalog__count" role="status">
          {e.catalogCount(visible.length, tools.length)}
        </p>
      </div>
      <div className="table-scroll">
        <table className="catalog__table type-data">
          <caption className="visually-hidden">{e.catalogCaption}</caption>
          <thead>
            <tr>
              <th scope="col">{e.colTool}</th>
              <th scope="col">{e.colKind}</th>
              <th scope="col">{e.colProfiles}</th>
              <th scope="col">{e.colDegraded}</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((tool) => (
              <tr data-kind={tool.kind} key={tool.name}>
                <th scope="row" title={tool.description}>
                  {tool.name}
                </th>
                <td>{tool.kind === "write" ? e.cellWrite : e.cellRead}</td>
                <td>{tool.profiles.map(audienceLabel).join(", ") || e.cellNoProfiles}</td>
                <td>{tool.mcp_allowed ? e.cellDegradedYes : e.cellDegradedNo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
