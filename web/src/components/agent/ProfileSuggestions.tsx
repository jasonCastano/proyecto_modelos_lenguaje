/** Consultas de ejemplo del perfil activo (spec 026, FR-009): quedan en el campo para revisarlas. */
import { audienceCard } from "../../data/profileSuggestions";
import { useLanguage, useT } from "../../i18n";

interface ProfileSuggestionsProps {
  audience: string;
  disabled: boolean;
  onPick: (text: string) => void;
}

export function ProfileSuggestions({ audience, disabled, onPick }: ProfileSuggestionsProps) {
  const t = useT();
  const card = audienceCard(audience, useLanguage().language);
  return (
    <section aria-labelledby="suggestions-title" className="side-panel">
      <h2 className="panel-title" id="suggestions-title">
        {t.agent.suggestions.title(card.label)}
      </h2>
      <ul className="suggestions">
        {card.suggestions.map((text) => (
          <li key={text}>
            <button
              className="suggestions__item"
              disabled={disabled}
              onClick={() => onPick(text)}
              type="button"
            >
              {text}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
