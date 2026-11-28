/**
 * Garantías de cada respuesta (spec 031): cuatro tarjetas, al modo de las cuatro tarjetas de
 * sostenibilidad del sitio oficial de Manuelita, cada una con su glifo y una frase.
 */
import { useT } from "../../i18n";

// Glifo y tono de cada tarjeta, en el orden de `t.home.guarantees.items`.
const GUARANTEES = [
  {
    tone: "var(--leaf-green)",
    icon: "M5 4h10l4 4v12H5z M15 4v4h4 M8 12h8 M8 16h6",
  },
  {
    tone: "var(--leaf-orange)",
    icon: "M6 3h12v18H6z M9 7h6 M9 11h1 M12 11h1 M15 11h0 M9 15h1 M12 15h1 M15 15v3",
  },
  {
    tone: "var(--leaf-red)",
    icon: "M5 12l4 4 10-10",
  },
  {
    tone: "var(--mussel)",
    icon: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M12 8v5 M12 16v.5",
  },
];

export function Guarantees() {
  const t = useT();
  return (
    <section aria-labelledby="garantias-title" className="site-section site-section--surface" id="garantias">
      <div className="wrap">
        <div className="sec-head">
          <h2 className="site-h2" id="garantias-title">
            {t.home.guarantees.title}
          </h2>
          <p className="site-lead">
            {t.home.guarantees.lead}
          </p>
        </div>
        <ul className="guarantees">
          {GUARANTEES.map((item, index) => (
            <li className="site-card guarantees__card" key={item.icon}>
              <svg
                aria-hidden="true"
                className="guarantees__icon"
                fill="none"
                stroke={item.tone}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.9"
                viewBox="0 0 24 24"
              >
                <path d={item.icon} />
              </svg>
              <h3>{t.home.guarantees.items[index].title}</h3>
              <p>{t.home.guarantees.items[index].body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
