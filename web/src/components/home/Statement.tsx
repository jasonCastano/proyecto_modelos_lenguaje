/**
 * La frase de la entrada con el momento «letters-assemble» de la skill (spec 031, research R8),
 * reimplementado: las letras empiezan dispersas y giradas y se ordenan una tras otra cuando la sección
 * entra en pantalla, una sola vez. Con «reducir movimiento» la frase queda quieta y visible desde el inicio.
 */
import { useEffect, useRef, useState } from "react";

import { PHOTOS, photoSrc, photoSrcSet } from "../../data/photos";
import { useT } from "../../i18n";

function scatter(index: number): React.CSSProperties {
  // Desplazamientos deterministas (sin azar), para que la primera pintura sea estable.
  const x = ((index * 37) % 41) - 20;
  const y = ((index * 53) % 61) - 30;
  const r = ((index * 29) % 50) - 25;
  return {
    "--dx": `${x * 3}px`,
    "--dy": `${y * 2}px`,
    "--rot": `${r}deg`,
    "--i": index,
  } as React.CSSProperties;
}

export function Statement() {
  const t = useT();
  const phrase = t.home.statement.phrase;
  const ref = useRef<HTMLHeadingElement>(null);
  const [assembled, setAssembled] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      setAssembled(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setAssembled(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      aria-labelledby="frase-title"
      className="site-section statement"
      data-moment="letters-assemble"
      id="frase"
    >
      <div className="wrap statement__wrap">
        <div className="statement__text">
        <h2
          aria-label={phrase}
          className="statement__line"
          data-assembled={assembled || undefined}
          id="frase-title"
          ref={ref}
        >
          {phrase.split(" ").map((word, w, words) => {
            const before = words.slice(0, w).join(" ").length + (w > 0 ? 1 : 0);
            return (
              <span aria-hidden="true" className="statement__word" key={`${word}-${w}`}>
                {[...word].map((letter, l) => (
                  <span className="statement__letter" key={l} style={scatter(before + l)}>
                    {letter}
                  </span>
                ))}
                {w < words.length - 1 ? " " : null}
              </span>
            );
          })}
        </h2>
        <p className="statement__sub">
          {t.home.statement.sub}
        </p>
        </div>
        <div className="photo statement__photo">
          <img
            alt={t.home.photoAlts.azucar ?? PHOTOS.azucar.alt}
            data-source="stand-in"
            data-subject={PHOTOS.azucar.subject}
            decoding="async"
            height={467}
            width={700}
            loading="lazy"
            sizes="(min-width: 1024px) 1100px, 100vw"
            src={photoSrc("azucar")}
            srcSet={photoSrcSet("azucar")}
          />
        </div>
      </div>
    </section>
  );
}
