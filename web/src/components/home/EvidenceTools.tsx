/**
 * Evidencia en la entrada (spec 031): las herramientas reales del proyecto con sus íconos a color
 * (Gil Barbara's logos, CC0; marcas de sus dueños, créditos en `public/media/iconos/icons-credits.json`)
 * y el acceso a la vista de evidencia, donde ahora viven también la consulta de los Módulos 1 y 2.
 */
import { useT } from "../../i18n";
import { Link } from "../../lib/router";

// El papel de cada herramienta viene del diccionario por `key`; el nombre de LangChain lleva conjunción.
const TOOLS = [
  { key: "qdrant", file: "qdrant.svg", name: "Qdrant" },
  { key: "deepseek", file: "deepseek.svg", name: "DeepSeek" },
  { key: "langchain", file: "langchain.svg", name: null },
  { key: "fastapi", file: "fastapi.svg", name: "FastAPI" },
  { key: "whatsapp", file: "whatsapp.svg", name: "WhatsApp" },
  { key: "python", file: "python.svg", name: "Python" },
] as const;

export function EvidenceTools() {
  const t = useT();
  const copy = t.home.evidence;
  return (
    <section aria-labelledby="evidencia-title" className="site-section" id="evidencia">
      <div className="wrap evidence-tools">
        <div className="sec-head">
          <h2 className="site-h2" id="evidencia-title">
            {copy.title}
          </h2>
          <p className="site-lead">
            {copy.lead}
          </p>
          <ol aria-label={copy.traceLabel} className="trace-fragment">
            <li>
              <code>router</code> {copy.trace.routerDetail} <span>{copy.trace.routerBy}</span>
            </li>
            <li>
              <code>search_documents</code> {copy.trace.searchDetail} <span>Qdrant</span>
            </li>
            <li>
              <code>{copy.trace.validate}</code> [U1] [U2] <span>{copy.trace.validateCount}</span>
            </li>
            <li>
              <code>{copy.trace.answer}</code> {copy.trace.answerDetail} <span>DeepSeek</span>
            </li>
          </ol>
          <div className="evidence-tools__actions">
            <Link className="btn" to="/evidencia">
              {copy.open}
            </Link>
          </div>
        </div>
        <ul className="tools-grid">
          {TOOLS.map((tool) => (
            <li className="site-card tools-grid__item" key={tool.key}>
              <img alt="" className="tools-grid__icon" height="40" loading="lazy" src={`/media/iconos/${tool.file}`} width="40" />
              <h3>{tool.name ?? copy.langchainName}</h3>
              <p>{copy.roles[tool.key]}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
