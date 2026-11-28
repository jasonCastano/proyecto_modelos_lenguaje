/**
 * Pestaña WhatsApp (spec 032, contracts/ui-contract.md). Dos secciones, una por pantalla:
 *
 * 1. `#whatsapp`: qué es chatear con Valer-IA por WhatsApp y qué se le puede preguntar.
 * 2. `#conectar`: las dos formas de entrar al chat, lado a lado: el enlace a WhatsApp Web (en el teléfono, la
 *    aplicación) y el QR para escanear la pantalla con el celular.
 *
 * El número vive en el `.env` del servidor, nunca en el repositorio: la página pide el enlace y el QR al
 * backend. Sin número válido, sin red o con una respuesta inesperada, explica que el chat no está disponible y
 * lleva al Agente. Spec 039: los textos siguen el idioma activo.
 */
import { useCallback, useEffect, useState } from "react";

import { photoSrc, photoSrcSet } from "../data/photos";
import { useLanguage, useT } from "../i18n";
import { whatsapp as whatsappMessages } from "../i18n/messages/whatsapp";
import { fetchWhatsAppLink } from "../lib/api";
import { Link } from "../lib/router";
import type { WhatsAppLink } from "../lib/types";

// El español, para quien importe las constantes (pruebas y otras áreas).
export const WA_NOTICE = whatsappMessages.es.notice;
export const WA_UNAVAILABLE = whatsappMessages.es.unavailable;

type State =
  | { kind: "loading" }
  | { kind: "ready"; link: WhatsAppLink }
  | { kind: "error" };

type NavigatorWithUAData = Navigator & { userAgentData?: { mobile?: boolean } };

/** Teléfono o tableta: WhatsApp Web no funciona en navegadores móviles (research R3). */
export function isMobileDevice(nav: NavigatorWithUAData = window.navigator): boolean {
  if (nav.userAgentData?.mobile === true) return true;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent ?? "");
}

function step(index: number) {
  return { "--step": index } as React.CSSProperties;
}

export function WhatsApp() {
  const t = useT().whatsapp;
  const { language } = useLanguage();
  const [state, setState] = useState<State>({ kind: "loading" });

  const load = useCallback(() => {
    setState({ kind: "loading" });
    let active = true;
    fetchWhatsAppLink()
      .then((link) => {
        if (active) setState({ kind: "ready", link });
      })
      .catch(() => {
        if (active) setState({ kind: "error" });
      });
    return () => {
      active = false;
    };
  }, []);

  // Spec 039: el saludo del enlace y del QR sigue el idioma; se vuelve a pedir al cambiarlo.
  useEffect(() => load(), [load, language]);

  const link = state.kind === "ready" && state.link.available ? state.link : null;
  const mobile = isMobileDevice();
  const href = link ? (mobile ? link.app_url : link.web_url) : null;
  const unavailable = state.kind === "error" || (state.kind === "ready" && !state.link.available);
  const modeText = link?.mode === "open" ? t.modeOpen : link?.mode === "closed" ? t.modeClosed : null;

  return (
    <>
      <section aria-labelledby="whatsapp-title" className="site-section wa" data-enter id="whatsapp">
        <div className="wrap wa__grid">
          <div className="wa__text">
            <p className="wa__notice wa-notice" data-enter-step style={step(0)}>
              {t.notice}
            </p>
            <h1 className="wa__title" data-enter-step id="whatsapp-title" style={step(1)} tabIndex={-1}>
              {t.title}
            </h1>
            <p className="wa__lead wa-lead" data-enter-step style={step(2)}>
              {t.lead}
            </p>
            <ul className="wa__points" data-enter-step style={step(3)}>
              {t.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <a className="btn wa__to-options" data-enter-step href="#conectar" style={step(4)}>
              {t.toOptions}
            </a>
          </div>
          <div className="wa__visual" data-enter-step style={step(5)}>
            <img
              alt=""
              className="wa__photo"
              data-source="stand-in"
              height={525}
              sizes="(min-width: 1024px) 640px, 100vw"
              src={photoSrc("cana", 700)}
              srcSet={photoSrcSet("cana")}
              width={700}
            />
          </div>
        </div>
      </section>

      <section
        aria-busy={state.kind === "loading"}
        aria-labelledby="conectar-title"
        className="site-section site-section--surface wa-connect"
        id="conectar"
      >
        <div className="wrap">
          <div className="wa-connect__head">
            <h2 className="site-h2" id="conectar-title">
              {t.connectTitle}
            </h2>
            {link && modeText ? (
              <p className="wa__mode" data-mode={link.mode} data-testid="wa-mode">
                {modeText}
              </p>
            ) : null}
          </div>

          {link ? (
            <div className="wa-connect__options">
              <article className="wa-option" aria-labelledby="wa-option-web">
                <h3 className="wa-option__title" id="wa-option-web">
                  {mobile ? t.fromThisPhone : t.fromThisComputer}
                </h3>
                <p className="wa-option__text">{mobile ? t.appText : t.webText}</p>
                <a
                  className="btn wa__open"
                  data-testid="wa-open"
                  href={href ?? undefined}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <img alt="" className="wa__icon" height={22} src="/media/iconos/whatsapp.svg" width={22} />
                  {mobile ? t.openApp : t.openWeb}
                  <span className="visually-hidden">{t.newTab}</span>
                </a>
                <p className="wa-option__needs wa-needs">{mobile ? t.needsApp : t.needsWeb}</p>
              </article>

              {link.qr_svg ? (
                <article className="wa-option wa-option--qr" aria-labelledby="wa-option-qr">
                  <h3 className="wa-option__title" id="wa-option-qr">
                    {mobile ? t.fromAnotherPhone : t.fromYourPhone}
                  </h3>
                  <div
                    aria-label={t.qrLabel}
                    className="wa__qr"
                    dangerouslySetInnerHTML={{ __html: link.qr_svg }}
                    data-testid="wa-qr"
                    role="img"
                  />
                  <p className="wa-option__text wa-option__qr-text">{t.qrText}</p>
                </article>
              ) : null}
            </div>
          ) : null}

          {state.kind === "loading" ? <p className="wa-connect__loading">{t.loading}</p> : null}

          {unavailable ? (
            <div className="wa__unavailable" role="status">
              <p className="wa__unavailable-text">{t.unavailable}</p>
              <div className="wa__unavailable-actions">
                <Link className="btn" to="/agente">
                  {t.talkHere}
                </Link>
                {state.kind === "error" ? (
                  <button className="btn btn--line" onClick={load} type="button">
                    {t.retry}
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
