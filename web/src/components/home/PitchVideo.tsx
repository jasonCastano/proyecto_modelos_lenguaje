/**
 * Video pitch de Valer-IA (spec 028; visual del hero desde la spec 031): lo primero de la entrada. Arranca sin sonido
 * y con subtítulos, se salta en un paso, no se impone dos veces en la misma sesión, respeta el
 * movimiento reducido y, si el video falta, deja la portada y la transcripción. El video se genera
 * fuera de línea con MAGI-2 (`video/pitch/`); la web solo lo sirve.
 *
 * Los navegadores no dejan sonar un video antes de que la persona interactúe con la página. Por eso
 * el sonido se activa con la primera interacción (clic, toque o tecla) en cualquier parte, y el
 * video vuelve al inicio para que no se pierda la primera frase (decisión del integrante, 2026-11-27).
 *
 * Spec 039: con la web en inglés usa la versión en inglés (narración, subtítulos, portada,
 * declaración y transcripción); si un idioma no tiene versión publicada, usa la española.
 */
import { useEffect, useRef, useState } from "react";

import { photoSrc, photoSrcSet } from "../../data/photos";
import { PITCH_VERSIONS } from "../../data/pitch";
import { useLanguage, useT } from "../../i18n";
import { Link } from "../../lib/router";

export const PITCH_SESSION_KEY = "valeria.pitch";
/** Aviso en español cuando falta el video; el componente usa `t.home.pitch.error` (mismo texto en español). */
export const PITCH_ERROR = "El video no está disponible; aquí tienes la transcripción.";
const FIRST_GESTURES = ["pointerdown", "keydown", "touchstart"] as const;

type Seen = "visto" | "saltado" | null;

function readSeen(): Seen {
  try {
    const value = window.sessionStorage.getItem(PITCH_SESSION_KEY);
    return value === "visto" || value === "saltado" ? value : null;
  } catch {
    return null;
  }
}

function writeSeen(value: Exclude<Seen, null>) {
  try {
    window.sessionStorage.setItem(PITCH_SESSION_KEY, value);
  } catch {
    // Sin almacenamiento de sesión el video simplemente no se recuerda.
  }
}

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

export function PitchVideo() {
  const t = useT();
  const { language } = useLanguage();
  const copy = t.home.pitch;
  const version = PITCH_VERSIONS[language] ?? PITCH_VERSIONS.es;
  const versionLang = PITCH_VERSIONS[language] ? language : "es";
  const video = useRef<HTMLVideoElement>(null);
  const [initial] = useState<Seen>(readSeen);
  const [reduced] = useState(prefersReducedMotion);
  const [compact, setCompact] = useState(initial !== null);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [muted, setMuted] = useState(true);
  const autoplay = initial === null && !reduced;
  // Se desarma con la primera interacción, al saltar o al usar el botón de sonido.
  const armed = useRef(autoplay);

  useEffect(() => {
    const element = video.current;
    if (!element || !autoplay) return;
    element.muted = true;
    const attempt = element.play?.();
    if (attempt && typeof attempt.catch === "function") attempt.catch(() => undefined);
  }, [autoplay]);

  useEffect(() => {
    const element = video.current;
    return () => element?.pause?.();
  }, []);

  // Primera interacción: activa el sonido y reinicia el video. Los controles del video, el botón
  // de sonido y «Saltar el video» no cuentan, porque ya expresan otra intención.
  useEffect(() => {
    if (!autoplay) return;
    function onFirstGesture(event: Event) {
      const target = event.target as Element | null;
      if (target?.closest?.(".pitch__video, .pitch__actions")) return;
      stop();
      if (!armed.current) return;
      armed.current = false;
      const element = video.current;
      if (!element || !element.muted || element.ended) return;
      element.muted = false;
      setMuted(false);
      element.currentTime = 0;
      const attempt = element.play?.();
      if (attempt && typeof attempt.catch === "function") attempt.catch(() => undefined);
    }
    function stop() {
      for (const name of FIRST_GESTURES) {
        document.removeEventListener(name, onFirstGesture, true);
      }
    }
    for (const name of FIRST_GESTURES) {
      document.addEventListener(name, onFirstGesture, true);
    }
    return stop;
  }, [autoplay]);

  function skip() {
    armed.current = false;
    const element = video.current;
    element?.pause?.();
    if (element) element.muted = true;
    setMuted(true);
    writeSeen("saltado");
    setCompact(true);
    document.getElementById("hero-title")?.focus();
  }

  function finish() {
    writeSeen("visto");
    setEnded(true);
  }

  function replay() {
    setCompact(false);
    setEnded(false);
    const element = video.current;
    if (!element) return;
    element.currentTime = 0;
    const attempt = element.play?.();
    if (attempt && typeof attempt.catch === "function") attempt.catch(() => undefined);
  }

  function toggleSound() {
    armed.current = false;
    const element = video.current;
    const next = !muted;
    if (element) element.muted = next;
    setMuted(next);
  }

  const openTranscript = reduced || failed;

  return (
    <div
      aria-label={copy.label}
      className="pitch pitch--hero"
      data-state={compact ? "compact" : "open"}
      data-testid="pitch"
      role="group"
    >
      <div className="pitch__frame photo">
        <img
          alt=""
          aria-hidden="true"
          className="pitch__backdrop"
          data-source="stand-in"
          height={525}
          width={700}
          sizes="(min-width: 1024px) 960px, 800px"
          src={photoSrc("cana")}
          srcSet={photoSrcSet("cana")}
        />
        <video
          className="pitch__video"
          controls
          muted
          onEnded={finish}
          onError={() => setFailed(true)}
          onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
          playsInline
          poster={version.poster}
          preload="metadata"
          ref={video}
          src={version.src}
        >
          <track
            default
            kind="captions"
            label={copy.captionsLabel}
            src={version.captions}
            srcLang={versionLang}
          />
        </video>
        <div className="pitch__actions">
          {compact ? (
            <button className="btn" onClick={replay} type="button">
              {copy.watch}
            </button>
          ) : (
            <>
              <button className="btn" onClick={toggleSound} type="button">
                {muted ? copy.unmute : copy.mute}
              </button>
              <button
                className="btn"
                data-testid="pitch-skip"
                onClick={skip}
                type="button"
              >
                {copy.skip}
              </button>
            </>
          )}
        </div>
      </div>
      <div className="pitch__card">
        <p className="pitch__disclaimer" lang={versionLang}>
          {version.disclaimer}.
        </p>
        {failed ? (
          <p className="pitch__error" role="status">
            {copy.error}
          </p>
        ) : null}
        {ended ? (
          <Link className="btn" to="/agente">
            {copy.start}
          </Link>
        ) : null}
        <details className="pitch__transcript" open={openTranscript}>
          <summary>{copy.transcript}</summary>
          <ol lang={versionLang}>
            {version.transcript.map((item) => (
              <li key={item.id}>{item.text}</li>
            ))}
          </ol>
        </details>
      </div>
    </div>
  );
}
