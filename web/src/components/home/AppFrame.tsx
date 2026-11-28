/**
 * La app en grande (spec 031, `app-frame` de la skill): una ventana del agente con la lista de
 * conversaciones y una respuesta abierta con sus citas y la fuente desplegada. HTML vivo, no captura.
 * La respuesta usa dos unidades reales del corpus oro (FSSC 22000 y la recertificación Bonsucro), con
 * sus documentos de origen.
 */
import { useT } from "../../i18n";
import { Link } from "../../lib/router";

// Solo la primera conversación está abierta; los títulos y perfiles vienen del diccionario.
const ACTIVE_THREAD = 0;

// Títulos y citas de los documentos de origen: no se traducen (spec 039, copy-en.md).

const SOURCES = [
  {
    tag: "U1",
    title: "Informe de Sostenibilidad Manuelita 2023-2024",
    quote:
      "Manuelita Azúcar y Energía está certificada por FSSC 22000, que acredita nuestra certificación de gestión de inocuidad alimentaria.",
    url: "https://www.manuelita.com/sostenibilidad",
  },
  {
    tag: "U2",
    title: "Noticias de Manuelita: recertificación de Bonsucro",
    quote:
      "Manuelita pasó satisfactoriamente la auditoría de recertificación realizada entre el 15 y el 19 de enero de 2024 […] versión 5.2.",
    url: "https://www.manuelita.com/manuelita-noticias/las-claves-de-manuelita-azucar-y-energia-para-lograr-la-recertificacion-de-bonsucro",
  },
];

export function AppFrame() {
  const t = useT();
  const copy = t.home.app;
  return (
    <section aria-labelledby="producto-title" className="site-section app-section" id="producto">
      <div className="wrap">
        <div className="sec-head">
          <h2 className="site-h2" id="producto-title">
            {copy.title}
          </h2>
          <p className="site-lead">
            {copy.lead}
          </p>
        </div>
        <div className="app-frame" role="presentation">
          <div aria-hidden="true" className="app-frame__bar">
            <span />
            <span />
            <span />
            <p>{copy.windowTitle}</p>
          </div>
          <div className="app-frame__body">
            <ul aria-label={copy.threadsLabel} className="app-frame__threads">
              {copy.threads.map((thread, index) => (
                <li data-active={index === ACTIVE_THREAD || undefined} key={thread.title}>
                  <strong>{thread.title}</strong>
                  <span>{thread.profile}</span>
                </li>
              ))}
            </ul>
            <div className="app-frame__chat">
              <p className="app-frame__profile">{t.shell.profile(copy.activeProfile)}</p>
              <p className="app-frame__ask">{copy.ask}</p>
              <div className="app-frame__answer">
                <p>
                  {copy.answerBefore}
                  <a href={SOURCES[0].url}>[U1]</a>
                  {copy.answerMiddle}{" "}
                  <a href={SOURCES[1].url}>[U2]</a>.
                </p>
                <p className="app-frame__meta">{copy.meta(SOURCES.length, "search_documents")}</p>
              </div>
            </div>
            <aside aria-label={copy.sourcesLabel} className="app-frame__sources">
              <p className="app-frame__sources-title">{copy.sourcesTitle}</p>
              {SOURCES.map((source) => (
                <article key={source.tag}>
                  <p className="app-frame__tag">{source.tag}</p>
                  <p className="app-frame__source-title">{source.title}</p>
                  <blockquote>{source.quote}</blockquote>
                </article>
              ))}
            </aside>
          </div>
        </div>
        <p className="app-section__go">
          <Link className="text-link" to="/agente">
            {copy.go}
          </Link>
        </p>
      </div>
    </section>
  );
}
