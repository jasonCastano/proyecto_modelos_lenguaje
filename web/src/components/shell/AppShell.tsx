/**
 * Marco común de la plataforma (spec 031): navegación centrada fija (nav-centre), barra de estado en las
 * áreas de trabajo y un pie que reúne el cierre y los enlaces (footer-statement), con la declaración
 * académica en todas las áreas, la etiqueta sintética en planificación y la línea de créditos de fotos.
 * Spec 039: los textos salen del diccionario del idioma activo y el selector de idioma está en la barra y en
 * el menú móvil. Las constantes exportadas conservan el español para quien las importe.
 */
import { useEffect, useState, type ReactNode } from "react";

import { PHOTO_CREDITS_URL } from "../../data/photos";
import { useT, type Messages } from "../../i18n";
import { usePlatform } from "../../lib/platform";
import { Link, type Route } from "../../lib/router";
import type { AppVersion } from "../../lib/types";
import { LanguageSwitch } from "./LanguageSwitch";

export const ACADEMIC_NOTE =
  "Proyecto académico de la Maestría en IA y Ciencia de Datos (UAO). No es un canal oficial de Manuelita.";
export const SYNTHETIC_LABEL = "Datos sintéticos de demostración";
export const PRIMARY_ACTION = "Habla con Valer-IA";

export const AREAS: { route: Route; label: string }[] = [
  { route: "/", label: "Entrada" },
  { route: "/agente", label: "Agente" },
  { route: "/planificacion", label: "Planificación" },
  { route: "/evidencia", label: "Evidencia" },
  { route: "/whatsapp", label: "WhatsApp" },
];

function SiteNav({ route, demo }: { route: Route; demo: boolean }) {
  const [open, setOpen] = useState(false);
  const t = useT();

  useEffect(() => setOpen(false), [route]);

  return (
    <header className="site-nav" data-open={open || undefined}>
      <div className="wrap site-nav__bar">
        <Link aria-label={t.shell.brandLabel} className="site-nav__brand" to="/">
          Valer-IA
        </Link>
        <nav aria-label={t.shell.navLabel} id="areas">
          <ul className="site-nav__links">
            {AREAS.map((area) => (
              <li key={area.route}>
                <Link aria-current={area.route === route ? "page" : undefined} to={area.route}>
                  {t.shell.areas[area.route]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="site-nav__end">
          {demo ? (
            <span className="site-nav__demo" title={t.shell.demoTitle}>
              {/* Spec 039: entre 1280 y 1439 px se ve la versión corta; la completa queda para lectores. */}
              <span className="site-nav__demo-full">{t.shell.demo}</span>
              <span aria-hidden="true" className="site-nav__demo-short">
                {t.shell.demoShort}
              </span>
            </span>
          ) : null}
          <LanguageSwitch className="site-nav__lang" />
          {route !== "/agente" ? (
            <Link className="btn" to="/agente">
              {t.shell.primaryAction}
            </Link>
          ) : null}
          <button
            aria-controls="areas"
            aria-expanded={open}
            className="btn btn--line site-nav__menu"
            onClick={() => setOpen((value) => !value)}
            type="button"
          >
            {open ? t.shell.menuClose : t.shell.menuOpen}
          </button>
        </div>
      </div>
    </header>
  );
}

export function TopBar() {
  const { audience } = usePlatform();
  const t = useT();
  return (
    <div className="top-bar">
      <span className="profile-chip" data-testid="active-profile">
        {t.shell.profile(t.shell.audiences[audience] ?? audience)}
      </span>
    </div>
  );
}

function versionText(version: AppVersion, t: Messages): string {
  const web = version.web === "ok" ? "" : t.shell.staleBuild;
  return `${t.shell.version(version.commit)}${web}`;
}

interface FooterProps {
  route: Route;
  version?: AppVersion | null;
}

export function SiteFooter({ route, version }: FooterProps) {
  const home = route === "/";
  const t = useT();
  return (
    <footer className="closing">
      <div className="wrap">
        {home ? (
          <section aria-labelledby="cierre-title" className="closing__close" id="cierre">
            <h2 className="closing__statement" id="cierre-title">
              {t.shell.closingStatement}
            </h2>
            <div>
              <Link className="btn" to="/agente">
                {t.shell.primaryAction}
              </Link>
            </div>
          </section>
        ) : null}
        <div className="closing__links">
          <div>
            <p className="closing__brand">Valer-IA</p>
            <p className="closing__note">{t.shell.academicNote}</p>
            {route === "/planificacion" ? (
              <p className="closing__note closing__synthetic">{t.shell.syntheticLabel}</p>
            ) : null}
          </div>
          <nav aria-label={t.shell.footerLabel}>
            <p className="closing__heading">{t.shell.footerAreas}</p>
            <ul>
              {AREAS.map((area) => (
                <li key={area.route}>
                  <Link className="text-link" to={area.route}>
                    {t.shell.areas[area.route]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="closing__heading">{t.shell.footerChannels}</p>
            <ul>
              <li>
                <Link className="text-link" to="/agente">
                  {t.shell.channelWeb}
                </Link>
              </li>
              <li>
                <Link className="text-link" to="/whatsapp">
                  {t.shell.channelWhatsApp}
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="closing__legal">
          <p>
            Valer-IA {new Date().getFullYear()} ·{" "}
            <a className="text-link" href={PHOTO_CREDITS_URL}>
              {t.shell.photoCredits}
            </a>
          </p>
          {version ? <p data-testid="app-version">{versionText(version, t)}</p> : null}
        </div>
      </div>
    </footer>
  );
}

interface AppShellProps {
  route: Route;
  demo: boolean;
  notice?: string | null;
  version?: AppVersion | null;
  children: ReactNode;
}

export function AppShell({ route, demo, notice, version, children }: AppShellProps) {
  const home = route === "/";
  // La entrada y la pestaña WhatsApp (spec 032) no usan la barra del perfil activo.
  const bare = home || route === "/whatsapp";
  const t = useT();
  return (
    <div className="site-shell" data-route={route}>
      <a className="skip-link" href="#contenido">
        {t.shell.skipLink}
      </a>
      <SiteNav demo={demo} route={route} />
      {bare ? null : <TopBar />}
      {notice ? (
        <p className="route-notice" role="status">
          {notice}
        </p>
      ) : null}
      <main className="app-main" id="contenido" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter route={route} version={version} />
    </div>
  );
}
