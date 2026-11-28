/**
 * Preguntas frecuentes de la entrada (spec 031, copy.md): cinco preguntas, respuestas planas. La de
 * WhatsApp enlaza a su pestaña (spec 032).
 */
import { useT } from "../../i18n";
import { Link, type Route } from "../../lib/router";

// Destino del enlace de la pregunta que lo lleva; el texto del enlace viene del diccionario.
const FAQ_LINK: Route = "/whatsapp";

export function Faq() {
  const t = useT();
  return (
    <section aria-labelledby="preguntas-title" className="site-section site-section--surface" id="preguntas">
      <div className="wrap faq">
        <h2 className="site-h2" id="preguntas-title">
          {t.home.faq.title}
        </h2>
        <div className="faq__list">
          {t.home.faq.items.map((item) => (
            <details className="faq__item" key={item.q} open>
              <summary>{item.q}</summary>
              <p>
                {item.a}
                {item.linkLabel ? (
                  <>
                    {" "}
                    <Link className="text-link" to={FAQ_LINK}>
                      {item.linkLabel}
                    </Link>
                  </>
                ) : null}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
