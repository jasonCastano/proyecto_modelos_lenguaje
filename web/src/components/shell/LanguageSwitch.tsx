/**
 * Selector de idioma (spec 039, contracts/i18n-web.md): dos botones, un clic, sin recargar. Cada opción declara
 * su propio idioma para que el lector de pantalla la pronuncie bien.
 */
import { useLanguage, useT, type Language } from "../../i18n";

const OPTIONS: { value: Language; short: string; name: string }[] = [
  { value: "es", short: "ES", name: "Español" },
  { value: "en", short: "EN", name: "English" },
];

export function LanguageSwitch({ className = "" }: { className?: string }) {
  const { language, setLanguage } = useLanguage();
  const t = useT();
  return (
    <div
      aria-label={t.shell.languageLabel}
      className={`lang-switch ${className}`.trim()}
      data-testid="language-switch"
      role="group"
    >
      {OPTIONS.map((option) => (
        // Sin aria-label: el nombre accesible es el nombre completo del idioma (texto oculto) y la sigla
        // visible no se lee, así el nombre y lo que se ve no se contradicen (axe label-content-name-mismatch).
        <button
          aria-pressed={language === option.value}
          className="lang-switch__option"
          key={option.value}
          lang={option.value}
          onClick={() => setLanguage(option.value)}
          title={option.name}
          type="button"
        >
          <span aria-hidden="true">{option.short}</span>
          <span className="visually-hidden">{option.name}</span>
        </button>
      ))}
    </div>
  );
}
