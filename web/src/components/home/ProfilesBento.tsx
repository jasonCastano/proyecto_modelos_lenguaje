/**
 * Los cinco perfiles en una rejilla bento (spec 031): glifo y color de cada uno, para quién es, qué puede
 * preguntar y su consulta de ejemplo, que abre el agente con ese perfil y el mensaje listo para revisar
 * (comportamiento de la spec 026). Los cinco son de libre elección en la web (spec 027).
 */
import { audienceCards } from "../../data/profileSuggestions";
import { useLanguage, useT } from "../../i18n";
import { queueMessage, setAudience } from "../../lib/platform";
import { navigate } from "../../lib/router";
import { PRODUCT_GLYPHS } from "../brand/ProductGlyphs";

export function ProfilesBento() {
  const t = useT();
  const { language } = useLanguage();
  function open(key: string, example: string) {
    setAudience(key);
    queueMessage(example, "draft");
    navigate("/agente");
  }

  return (
    <section aria-labelledby="perfiles-title" className="site-section site-section--surface" id="perfiles">
      <div className="wrap">
        <div className="sec-head">
          <h2 className="site-h2" id="perfiles-title">
            {t.home.profiles.title}
          </h2>
          <p className="site-lead">
            {t.home.profiles.lead}
          </p>
        </div>
        <ul className="bento">
          {audienceCards(language).map((card) => {
            const Glyph = PRODUCT_GLYPHS[card.glyph];
            // Spec 039: las tarjetas viven en data/profileSuggestions.ts en los dos idiomas (un solo dueño).
            const copy = card;
            return (
              <li className="bento__cell" data-profile={card.key} key={card.key}>
                <button
                  className="site-card bento__card"
                  onClick={() => open(card.key, copy.example)}
                  type="button"
                >
                  <span className="bento__glyph">
                    <Glyph size={30} />
                  </span>
                  <h3>{copy.label}</h3>
                  <span className="bento__for">{copy.forWhom}</span>
                  <span className="bento__ask">{copy.canAsk}</span>
                  <span className="bento__example">{copy.example}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
