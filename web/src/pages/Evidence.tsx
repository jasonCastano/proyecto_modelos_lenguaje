/**
 * Panel de evidencia técnica del Módulo 3 (spec 026, historia 3): servicios, catálogo, traza del
 * turno y evaluaciones publicadas, sin abrir la terminal. Todo es de solo lectura. Desde la spec 031
 * también aloja la consulta, el resumen y la FAQ de los Módulos 1 y 2, que salieron de la entrada.
 */
import { useEffect, useState } from "react";

import { EvaluationsTable } from "../components/evidence/EvaluationsTable";
import { LimitsNote } from "../components/LimitsNote";
import { RagConsole } from "../components/RagConsole";
import { ServiceStatusBar } from "../components/evidence/ServiceStatusBar";
import { ToolCatalogTable } from "../components/evidence/ToolCatalogTable";
import { TraceViewer } from "../components/evidence/TraceViewer";
import { useLanguage, useT } from "../i18n";
import { getEvaluations, getServices, getTools, getTrace } from "../lib/evidence";
import {
  ApiClientError,
  type PublishedEvaluation,
  type ServiceStatus,
  type ToolEvidence,
  type HealthStatus,
  type TurnTrace,
} from "../lib/types";

const THREAD_KEY = "manuelita.chat.thread";

/** Errores de carga posibles; se guardan como clave para que cambien con el idioma. */
type LoadError = "servicesError" | "toolsError" | "evaluationsError";

export function currentThreadId(): string | null {
  try {
    const raw = window.sessionStorage.getItem(THREAD_KEY);
    const parsed = raw ? (JSON.parse(raw) as { id?: string }) : null;
    return parsed?.id ?? null;
  } catch {
    return null;
  }
}

export function Evidence({ health = null }: { health?: HealthStatus | null }) {
  const [services, setServices] = useState<ServiceStatus[]>([]);
  const [tools, setTools] = useState<ToolEvidence[]>([]);
  const [evaluations, setEvaluations] = useState<PublishedEvaluation[]>([]);
  const [trace, setTrace] = useState<TurnTrace | null>(null);
  // null = «sin hilo»: el texto sale del diccionario para seguir el idioma activo.
  const [traceMessage, setTraceMessage] = useState<string | null>(null);
  const [error, setError] = useState<LoadError | null>(null);
  const e = useT().evidence;
  const { language } = useLanguage();

  function loadTrace(turn?: number) {
    const threadId = currentThreadId();
    if (!threadId) {
      setTrace(null);
      setTraceMessage(null);
      return;
    }
    void getTrace(threadId, turn)
      .then(setTrace)
      .catch((caught) => {
        setTrace(null);
        setTraceMessage(caught instanceof ApiClientError ? caught.apiError.message : null);
      });
  }

  useEffect(() => {
    void getServices()
      .then((result) => setServices(result.services))
      .catch(() => setError("servicesError"));
    void getTools()
      .then((result) => setTools(result.tools))
      .catch(() => setError("toolsError"));
    void getEvaluations()
      .then(setEvaluations)
      .catch(() => setError("evaluationsError"));
    loadTrace();
    // Spec 039: los textos del servidor se vuelven a pedir en el idioma nuevo.
  }, [language]);

  return (
    <div className="evidence">
      <header className="area-head">
        <h1 className="type-display area-head__title">{e.title}</h1>
        <p className="area-head__lead">{e.lead}</p>
      </header>
      {error ? (
        <p className="inline-error" role="alert">
          {e[error]}
        </p>
      ) : null}
      <ServiceStatusBar services={services} />
      <div className="evidence__grid">
        <ToolCatalogTable tools={tools} />
        <TraceViewer message={traceMessage ?? e.noThread} onTurn={(turn) => loadTrace(turn)} trace={trace} />
      </div>
      <EvaluationsTable evaluations={evaluations} />
      <section aria-labelledby="modules-heading" className="modules">
        <h2 className="section-title" id="modules-heading">
          {e.modulesTitle}
        </h2>
        <p className="modules__lead">{e.modulesLead}</p>
        <RagConsole health={health} />
      </section>
      <div id="limites">
        <LimitsNote />
      </div>
    </div>
  );
}
