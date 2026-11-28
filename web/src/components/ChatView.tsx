import { useEffect, useRef, useState, type FormEvent } from "react";

import {
  deleteMemory,
  getMemory,
  getObservability,
  getProfiles,
  getThread,
  type ObservabilityStatus,
  resumeThread,
  sendChat,
  STREAM_TIMEOUT_MS,
  streamChat,
} from "../lib/chat";
import {
  ApiClientError,
  type ApiError,
  type ChatResponse,
  type ChatRoute,
  type ChatRouteName,
  type ChatStreamEvent,
  type ChatTurn,
  type ChatVariant,
  type ContactRecord,
  type InputMeta,
  type Citation,
  type MemoryItem,
  type Mode,
  type PendingAction,
  type ProfileItem,
  type ProfileOption,
  type RetrievalTrace,
} from "../lib/types";
import { messagesFor, useT } from "../i18n";
import { formatNumber } from "../i18n/format";
import { audienceLabel } from "../lib/platform";
import { useDictation, type TranscriptInfo } from "../lib/useDictation";
import { useVoice } from "../lib/useVoice";
import { adoptUser, resetVisit, viewMode, visitUser } from "../lib/session";
import { AgentAvatar } from "./AgentAvatar";
import { ApprovalCard } from "./ApprovalCard";
import { ContactRecordPanel } from "./ContactRecordPanel";
import { MicButton } from "./MicButton";
import { RetrievedFragments } from "./RetrievedFragments";
import { QuickReplies } from "./QuickReplies";
import { SourceList } from "./SourceList";
import { VoiceControls } from "./VoiceControls";
import { WelcomeMessage } from "./WelcomeMessage";

const THREAD_KEY = "manuelita.chat.thread";
const MAX_CHARS = 500;
// Etiquetas de memoria, rutas, Jev y decisiones: t.agent.chat en i18n/messages/agent.ts (spec 039).

/** Nombre visible de la ruta en el idioma activo. */
function routeLabel(route: ChatRouteName): string {
  return messagesFor().agent.chat.routes[route] ?? route;
}

/** Spec 022: resumen de lo que hizo el gatekeeper Jev en el turno (vista técnica). */
export function jevSummary(jev: ChatTurn["jev"]): string | null {
  if (!jev || jev.status === "skipped") return null;
  const t = messagesFor().agent.chat;
  if (jev.status === "failed") return t.jevFailed(jev.reason ?? "error");
  const confidence = formatNumber(jev.confidence ?? 0, undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const route = jev.route ? routeLabel(jev.route) : "—";
  const latency = jev.latency_ms !== undefined ? ` · ${jev.latency_ms} ms` : "";
  return jev.accepted
    ? t.jevAccepted(route, confidence, latency)
    : t.jevSuggested(route, confidence, latency);
}

/**
 * Mensajes de los casos de la rúbrica del Módulo 2 (docs/rubrica_modulo2.md). El mensaje se queda en
 * español porque el enrutador del servidor está afinado con él; la etiqueta del botón se traduce
 * (t.agent.chat.demoCases, mismo orden).
 */
export const DEMO_CASES: Array<{ label: string; message: string }> = [
  { label: "RAG documental", message: "¿Qué dice el corpus sobre la política de calidad?" },
  { label: "Memoria: presentarse", message: "Me llamo Ana y trabajo en Carvajal" },
  { label: "Memoria: recordar", message: "¿Dónde trabajo?" },
  { label: "Dato estructurado", message: "¿Cuántas filiales tiene Manuelita?" },
  {
    label: "Ruta mixta",
    message:
      "Compara la meta de sostenibilidad del informe con cuántas toneladas de caña procesa Manuelita",
  },
  { label: "Saludo sin buscar", message: "Hola, buenas tardes" },
];

const RECENT_KEY = "manuelita.chat.recent";
const AVATAR_HIDDEN_KEY = "manuelita.avatar.hidden";
const RECENT_MAX = 6;

interface RecentThread {
  id: string;
  variant: ChatVariant;
  title: string;
}

function readRecent(): RecentThread[] {
  try {
    const parsed = JSON.parse(readLocal(RECENT_KEY) ?? "[]") as RecentThread[];
    return Array.isArray(parsed) ? parsed.filter((item) => item && item.id) : [];
  } catch {
    return [];
  }
}

function rememberThread(entry: RecentThread): RecentThread[] {
  const others = readRecent().filter((item) => item.id !== entry.id);
  const existing = readRecent().find((item) => item.id === entry.id);
  const next = [existing ?? entry, ...others].slice(0, RECENT_MAX);
  writeLocal(RECENT_KEY, JSON.stringify(next));
  return next;
}

function readSession(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSession(key: string, value: string | null): void {
  try {
    if (value === null) {
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, value);
    }
  } catch {
    // Sin almacenamiento de sesión el hilo dura lo que dure la página.
  }
}

function readLocal(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return readSession(key);
  }
}

function writeLocal(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    writeSession(key, value);
  }
}

/** Usuario anónimo estable en este navegador: la memoria de largo plazo lo usa como namespace. */

interface StoredThread {
  id: string;
  variant: ChatVariant;
}

/** Hilo en la URL (`#/chat/<uuid>`): la conversación sobrevive a recargas y se puede compartir. */
const THREAD_HASH = /^#\/chat\/([0-9a-f-]{36})$/i;

export function threadFromHash(hash: string): string | null {
  return THREAD_HASH.exec(hash)?.[1] ?? null;
}

function writeThreadHash(threadId: string | null) {
  try {
    const next = threadId ? `#/chat/${threadId}` : "#/chat";
    if (window.location.hash !== next) window.history.replaceState(null, "", next);
  } catch {
    // Sin History API (entornos de prueba restringidos): el hilo sigue en sessionStorage.
  }
}

function readThread(): StoredThread | null {
  const fromUrl = typeof window !== "undefined" ? threadFromHash(window.location.hash) : null;
  if (fromUrl) {
    const saved = readSession(THREAD_KEY);
    let variant: ChatVariant = "chain";
    try {
      const parsed = saved ? (JSON.parse(saved) as StoredThread) : null;
      if (parsed?.id === fromUrl && parsed.variant === "agent") variant = "agent";
    } catch {
      variant = "chain";
    }
    return { id: fromUrl, variant };
  }
  const raw = readSession(THREAD_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredThread;
    return parsed.id && (parsed.variant === "chain" || parsed.variant === "agent") ? parsed : null;
  } catch {
    return null;
  }
}

function turnTrace(turn: ChatTurn): RetrievalTrace | null {
  if (turn.fragments.length === 0) return null;
  return {
    mode: "hybrid",
    semantic_available: true,
    candidates: turn.fragments.length,
    threshold: 0,
    fragments: turn.fragments,
    used_unit_ids: turn.fragments.map((fragment) => fragment.unit_id),
    notes: [],
    elapsed_ms: turn.metrics.latency_ms,
  };
}

function turnCitations(turn: ChatTurn): Citation[] {
  return turn.citations.map((citation) => ({
    label: citation.label,
    title: (citation.title || citation.url).split("\n")[0].slice(0, 120),
    url: citation.url,
    section_path: [],
    authority: "first_party",
  }));
}

/** Spec 018: en la vista de visitante, las marcas de redacción se muestran en lenguaje natural. */
export function visitorText(text: string): string {
  const labels = messagesFor().agent.chat.redacted;
  return text.replace(/\[REDACTED_([A-Z_]+)\]/g, (match, kind: string) => labels[kind] ?? match);
}

function seconds(ms: number, digits = 1): string {
  return formatNumber(ms / 1000, undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** Spec 023: «🎙 por voz · audio 2,0 s · reconocimiento 0,45 s» (vista técnica). */
export function inputSummary(input: ChatTurn["input"]): string | null {
  if (!input || input.source !== "voice") return null;
  const t = messagesFor().agent.chat;
  const parts = [
    t.inputVoice,
    t.inputAudio(seconds(input.audio_ms)),
    t.inputRecognition(seconds(input.stt_ms, 2)),
  ];
  if (input.edited) parts.push(t.inputEdited);
  if (input.handsfree) parts.push(t.inputHandsfree);
  return parts.join(" · ");
}

/** Texto dictado recortado al máximo del campo, en un límite de palabra. */
export function clipDictated(text: string, limit: number): string {
  const clean = text.trim();
  if (clean.length <= limit) return clean;
  const cut = clean.slice(0, limit);
  const space = cut.lastIndexOf(" ");
  return (space > limit / 2 ? cut.slice(0, space) : cut).trimEnd();
}

export function ChatTurnCard({
  turn,
  firstAudioMs,
  onListen,
  technical = true,
}: {
  turn: ChatTurn;
  /** Spec 018: en la vista normal (visitantes) se ocultan ruta, fragmentos y métricas. */
  technical?: boolean;
  /** Spec 016: tiempo hasta el primer audio de la lectura en vivo. */
  firstAudioMs?: number;
  /** Spec 016: lee la respuesta en voz alta; sin voz no se muestra el botón. */
  onListen?: () => void;
}) {
  const t = useT().agent.chat;
  const route = turn.route;
  const kind = route.route === "clarify" ? "clarify" : turn.fallback ? "fallback" : "answered";
  const anomalous = turn.fragments.filter((fragment) => fragment.anomalous);
  return (
    <li className="chat-turn" data-testid="chat-turn" data-kind={kind}>
      <p className="chat-question">
        <span className="sr-only">{t.questionSr}</span>
        {technical ? turn.question : visitorText(turn.question)}
      </p>
      {technical ? (
        <div className="chat-route">
          <span className="fragments-badge" data-testid="route-chip">
            {t.routeChip(t.routes[route.route] ?? route.route, Math.round(route.confidence * 100))}
          </span>
          <span className="fragments-meta">{route.reason}</span>
        </div>
      ) : null}
      {technical && anomalous.length > 0 ? (
        <div className="console-message" data-kind="warning" data-testid="anomaly-warning" role="note">
          {anomalous.map((fragment) => (
            <p key={fragment.label}>
              {t.anomaly(fragment.label, (fragment.anomaly_reasons ?? []).join(", "))}
              {fragment.neutralized_sentences ? t.neutralized(fragment.neutralized_sentences) : ""}
            </p>
          ))}
        </div>
      ) : null}
      {technical ? <RetrievedFragments trace={turnTrace(turn)} showMeta={false} /> : null}
      {technical && turn.structured_rows.length > 0 ? (
        <ul className="chat-rows" data-testid="structured-rows">
          {turn.structured_rows.map((row) => (
            <li key={row.fact_id}>
              [{row.label}] {row.subject_label} · {row.attribute}: {row.value}
              {row.year ? ` (${row.year})` : ""}
            </li>
          ))}
        </ul>
      ) : null}
      <div className={`answer ${turn.fallback ? "answer-fallback" : ""}`}>
        <p className="answer-body">{turn.answer}</p>
        <SourceList citations={turnCitations(turn)} />
        {technical ? (
        <p className="answer-meta" data-testid="turn-trace">
          {t.decidedBy(t.decided[route.decided_by] ?? route.decided_by)}
          {route.alternative ? t.alternative(t.routes[route.alternative] ?? route.alternative) : ""}
          {t.metrics(
            turn.metrics.latency_ms,
            turn.metrics.model_calls,
            turn.metrics.tool_calls,
            turn.metrics.input_tokens + turn.metrics.output_tokens,
          )}
          {firstAudioMs !== undefined ? t.firstAudio(seconds(firstAudioMs)) : ""}
          {inputSummary(turn.input) ? (
            <span data-testid="turn-input"> · {inputSummary(turn.input)}</span>
          ) : null}
          {turn.profile ? (
            <span data-testid="turn-profile"> · {t.profileTag(audienceLabel(turn.profile))}</span>
          ) : null}
          {jevSummary(turn.jev) ? (
            <span data-kind={turn.jev?.status} data-testid="turn-jev">
              {" "}
              · {jevSummary(turn.jev)}
            </span>
          ) : null}
        </p>
        ) : null}
        {technical && (turn.plan_steps?.length || turn.tools?.length) ? (
          <details className="answer-meta turn-tools" data-testid="turn-tools">
            <summary>
              {t.toolsSummary(turn.tools?.length ?? 0)}
            </summary>
            {turn.plan_steps?.length ? (
              <ol data-testid="turn-plan">
                {turn.plan_steps.map((step, index) => (
                  <li key={`${index}-${step}`}>{step}</li>
                ))}
              </ol>
            ) : null}
            {turn.tools?.length ? (
              <ul data-testid="turn-tool-list">
                {turn.tools.map((call) => (
                  <li data-ok={call.ok} key={`${call.step}-${call.name}`}>
                    <code>{call.name}</code> · {call.duration_ms} ms
                    {call.ok ? "" : t.toolError(call.error ?? t.unknownError)}
                  </li>
                ))}
              </ul>
            ) : null}
          </details>
        ) : null}
        {onListen && turn.answer ? (
          <button className="btn btn-link" data-testid="turn-listen" onClick={onListen} type="button">
            {t.listen}
          </button>
        ) : null}
      </div>
    </li>
  );
}

interface LiveTurn {
  question: string;
  route: ChatRoute | null;
  stage: string;
  text: string;
}

function liveStage(event: ChatStreamEvent, current: LiveTurn): LiveTurn {
  const t = messagesFor().agent.chat;
  switch (event.event) {
    case "route":
      return {
        ...current,
        route: event.route,
        stage: ["direct", "out_of_scope", "clarify"].includes(event.route.route)
          ? event.route.act
            ? t.stageThinking
            : t.stageDirect
          : t.stageRetrieving,
      };
    case "tool":
      return { ...current, stage: t.stageTool(event.tools.join(", ")) };
    case "retrieval":
      return {
        ...current,
        stage: t.stageRetrieval(event.fragments, event.structured_rows),
      };
    case "token":
    case "sentence":
      return { ...current, stage: t.stageWriting, text: current.text + event.text };
    default:
      return current;
  }
}

function LiveTurnCard({ live }: { live: LiveTurn }) {
  const t = useT().agent.chat;
  return (
    <li className="chat-turn" data-testid="chat-live" data-kind="streaming" aria-busy="true">
      <p className="chat-question">{live.question}</p>
      <div className="chat-route">
        {live.route ? (
          <span className="fragments-badge">
            {t.routeChip(t.routes[live.route.route] ?? live.route.route, Math.round(live.route.confidence * 100))}
          </span>
        ) : null}
        <span className="fragments-meta">{live.stage}</span>
      </div>
      {live.text ? (
        <div className="answer">
          <p className="answer-body" aria-live="polite">
            {live.text}
          </p>
        </div>
      ) : null}
    </li>
  );
}

/** Spec 026: la plataforma controla el perfil y entrega mensajes desde otras áreas. Todo opcional:
 * sin estas props, ChatView se comporta como en las specs 014–025. */
export interface ChatViewProps {
  mode: Mode;
  /** Perfil elegido fuera (selector de la plataforma). `undefined` = el de la vista técnica. */
  audience?: string | null;
  /** Variante inicial si no hay un hilo guardado (la plataforma usa el agente). */
  initialVariant?: ChatVariant;
  /** Mensaje que otra área deja para el agente; se procesa una sola vez por `id`. */
  outbox?: { id: number; text: string; kind: "send" | "draft" } | null;
  onOutboxTaken?: (id: number) => void;
  /** Cada incremento pide olvidar la memoria (misma acción con aprobación que «Olvidar»). */
  forgetRequest?: number;
  /** Último turno y su hilo, para los paneles de fuentes y de evidencia. */
  onTurn?: (turn: ChatTurn | null, threadId: string | null) => void;
  /** Memoria de largo plazo vigente, para el panel de memoria. */
  onMemory?: (memory: { preferences: MemoryItem[]; profile: ProfileItem[] }) => void;
}

export function ChatView({
  mode,
  audience: externalAudience,
  initialVariant,
  outbox,
  onOutboxTaken,
  forgetRequest,
  onTurn,
  onMemory,
}: ChatViewProps) {
  const t = useT().agent.chat;
  const stored = useRef(readThread());
  const [variant, setVariant] = useState<ChatVariant>(
    stored.current?.variant ?? initialVariant ?? "chain",
  );
  const [threadId, setThreadId] = useState<string | null>(stored.current?.id ?? null);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [action, setAction] = useState<PendingAction | null>(null);
  const [actionQuestion, setActionQuestion] = useState("");
  const [error, setError] = useState<ApiError | null>(null);
  const [preferences, setPreferences] = useState<MemoryItem[]>([]);
  const [profile, setProfile] = useState<ProfileItem[]>([]);
  const [live, setLive] = useState<LiveTurn | null>(null);
  const [recent, setRecent] = useState<RecentThread[]>(() => readRecent());
  const [observability, setObservability] = useState<ObservabilityStatus | null>(null);
  // Spec 025: perfil de atención elegido en la vista técnica (null = el del hilo).
  const [audience, setAudience] = useState<string | null>(null);
  const activeAudience = externalAudience !== undefined ? externalAudience : audience;
  const [profileOptions, setProfileOptions] = useState<ProfileOption[]>([]);
  // Spec 019: registro del contacto (CRM) del hilo; solo se muestra en la vista técnica.
  const [contact, setContact] = useState<ContactRecord | null>(null);
  const userId = useRef(visitUser());
  // Spec 018: vista de visitante (normal) o de sustentación (técnica, con ?vista=tecnica).
  const technical = useRef(viewMode() === "tecnica").current;
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!technical) return;
    void getProfiles(userId.current)
      .then((rows) => setProfileOptions(Array.isArray(rows) ? rows : []))
      .catch(() => setProfileOptions([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function chooseProfile(key: string) {
    setAudience(key || null);
    // La planificación industrial solo existe en la variante agente.
    if (key === "planificador" && variant !== "agent") startOver("agent");
  }

  function refreshObservability() {
    void getObservability(mode)
      .then(setObservability)
      .catch(() => setObservability(null));
  }
  const voice = useVoice();
  const [voiceKeys, setVoiceKeys] = useState<Record<number, string>>({});
  // Spec 023: dictado. `pendingInput` guarda el texto insertado para saber si se editó.
  const pendingInput = useRef<{ meta: InputMeta; text: string } | null>(null);
  const [handsfreeSend, setHandsfreeSend] = useState<{ text: string; meta: InputMeta } | null>(null);
  const [replies, setReplies] = useState(0);
  const lastSpoken = turns.length ? turns[turns.length - 1].answer : null;
  const dictation = useDictation({
    voice,
    threadId,
    busy,
    replies,
    lastSpoken,
    onTranscript: receiveTranscript,
  });

  function receiveTranscript(text: string, meta: InputMeta, _info: TranscriptInfo) {
    if (meta.handsfree) {
      const clean = clipDictated(text, MAX_CHARS);
      setMessage(clean);
      pendingInput.current = null;
      setHandsfreeSend({ text: clean, meta });
      return;
    }
    setMessage((previous) => {
      const joined = previous.trim() ? `${previous.trimEnd()} ${text.trim()}` : text.trim();
      const next = clipDictated(joined, MAX_CHARS);
      pendingInput.current = { meta, text: next };
      return next;
    });
  }

  function inputFor(text: string): InputMeta | undefined {
    const pending = pendingInput.current;
    if (!pending) return undefined;
    return { ...pending.meta, edited: text !== pending.text.trim() };
  }

  // Manos libres: el texto se ve 400 ms en el campo y se envía cuando no hay otra petición.
  useEffect(() => {
    if (!handsfreeSend || busy || action !== null) return undefined;
    const timer = window.setTimeout(() => {
      const pending = handsfreeSend;
      setHandsfreeSend(null);
      void send(pending.text, pending.meta);
    }, 400);
    return () => window.clearTimeout(timer);
    // `send` lee el estado vigente; basta con reaccionar a estos tres valores.
  }, [handsfreeSend, busy, action]);
  // Spec 017: avatar con sincronización de labios (visible por defecto; preferencia en el navegador).
  const [avatarHidden, setAvatarHidden] = useState(() => readLocal(AVATAR_HIDDEN_KEY) === "1");
  const avatarDebug = useRef(
    typeof window !== "undefined" && new URLSearchParams(window.location.search).has("avatarDebug"),
  );
  const avatarState = voice.speaking ? "speaking" : busy || voice.pending ? "thinking" : "idle";

  function toggleAvatar() {
    setAvatarHidden((previous) => {
      const next = !previous;
      writeLocal(AVATAR_HIDDEN_KEY, next ? "1" : "0");
      return next;
    });
  }

  function refreshPreferences() {
    void getMemory(userId.current)
      .then((view) => {
        setPreferences(view.items ?? []);
        setProfile(view.profile ?? []);
        onMemory?.({ preferences: view.items ?? [], profile: view.profile ?? [] });
      })
      .catch(() => {
        setPreferences([]);
        setProfile([]);
        onMemory?.({ preferences: [], profile: [] });
      });
  }

  useEffect(() => {
    refreshPreferences();
    refreshObservability();
    const saved = stored.current;
    if (!saved) return;
    let active = true;
    void getThread(saved.id)
      .then((view) => {
        if (!active) return;
        setVariant(view.variant);
        setTurns(view.turns);
        setAction(view.pending_action);
        setContact(view.contact ?? null);
        writeThreadHash(saved.id);
        refreshPreferences();
      })
      .catch(() => {
        if (!active) return;
        writeSession(THREAD_KEY, null);
        writeThreadHash(null);
        setThreadId(null);
      });
    return () => {
      active = false;
    };
  }, []);

  /** Retoma un hilo guardado: el estado vive en el checkpointer del servidor, no en el navegador. */
  async function openThread(entry: RecentThread) {
    voice.stop();
    setBusy(true);
    setError(null);
    try {
      const view = await getThread(entry.id);
      setVariant(view.variant);
      setThreadId(entry.id);
      setTurns(view.turns);
      setAction(view.pending_action);
      setContact(view.contact ?? null);
      setActionQuestion("");
      writeSession(THREAD_KEY, JSON.stringify({ id: entry.id, variant: view.variant }));
      writeThreadHash(entry.id);
    } catch (caught) {
      setRecent(() => {
        const next = readRecent().filter((item) => item.id !== entry.id);
        writeLocal(RECENT_KEY, JSON.stringify(next));
        return next;
      });
      report(caught);
    } finally {
      setBusy(false);
    }
  }

  function startOver(nextVariant: ChatVariant = variant) {
    voice.stop();
    setVoiceKeys({});
    writeSession(THREAD_KEY, null);
    writeThreadHash(null);
    setVariant(nextVariant);
    setThreadId(null);
    setTurns([]);
    setAction(null);
    setContact(null);
    setError(null);
  }

  function report(caught: unknown) {
    setError(
      caught instanceof ApiClientError
        ? caught.apiError
        : {
            code: "unexpected_error",
            message: messagesFor().agent.chat.errorUnexpected,
            retryable: true,
            action: "reintentar",
          },
    );
  }

  async function decide(decision: "approve" | "edit" | "reject", args?: Record<string, unknown>) {
    if (!threadId || !action) return;
    setBusy(true);
    setError(null);
    try {
      const response = await resumeThread(threadId, action.action_id, decision, args);
      if (response.client?.user_id && response.client.user_id !== userId.current) {
        userId.current = response.client.user_id;
        adoptUser(response.client.user_id);
      }
      setTurns((previous) => [...previous, response.turn]);
      if (response.contact) setContact(response.contact);
      setAction(response.status === "pending_approval" ? response.pending_action : null);
      refreshPreferences();
    } catch (caught) {
      report(caught);
    } finally {
      setBusy(false);
    }
  }

  async function forgetPreferences() {
    if (!threadId) return;
    setBusy(true);
    setError(null);
    try {
      const response = await deleteMemory(userId.current, threadId);
      setAction(response.pending_action);
      setActionQuestion(messagesFor().agent.chat.forgetQuestion);
    } catch (caught) {
      report(caught);
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = message.trim();
    await send(clean, inputFor(clean));
  }

  async function send(clean: string, inputMeta?: InputMeta) {
    pendingInput.current = null;
    if (!clean) {
      setError({
        code: "empty_question",
        message: messagesFor().agent.chat.errorEmpty,
        retryable: false,
        action: "revisar",
      });
      return;
    }
    setBusy(true);
    setError(null);
    const input = {
      message: clean,
      threadId,
      userId: userId.current,
      variant,
      mode,
      ...(inputMeta ? { input: inputMeta } : {}),
      ...(activeAudience ? { profile: activeAudience } : {}),
    };
    let current: LiveTurn = { question: clean, route: null, stage: messagesFor().agent.chat.stageRouting, text: "" };
    setLive(current);
    // Spec 016: el envío es el gesto que habilita el audio; corta cualquier lectura anterior.
    const voiceKey = voice.startLive(threadId);
    const abort = new AbortController();
    controller.current = abort;
    const timer = window.setTimeout(() => abort.abort("timeout"), STREAM_TIMEOUT_MS);
    try {
      let response: ChatResponse;
      try {
        response = await streamChat(
          input,
          (event) => {
            current = liveStage(event, current);
            setLive(current);
            if (event.event === "token") voice.pushToken(event.text);
            if (event.event === "sentence") voice.pushSentence(event.text.trim());
          },
          abort.signal,
        );
      } catch (caught) {
        // Solo un servidor sin la ruta de streaming (404 sin cuerpo de error) cae a POST /api/chat;
        // un 5xx, un hilo inexistente o una cancelación se informan tal cual.
        const unavailable =
          caught instanceof ApiClientError && caught.apiError.code === "stream_unavailable";
        if (!unavailable) throw caught;
        response = await sendChat(input, abort.signal);
      }
      if (response.client?.reset) {
        // «Empecemos de nuevo»: cliente anónimo nuevo y conversación limpia.
        voice.finishLive(response.turn.answer, response.thread_id);
        userId.current = resetVisit();
        startOver();
        setMessage("");
        return;
      }
      if (response.client?.user_id && response.client.user_id !== userId.current) {
        // Cliente reconocido por correo y nombre: los turnos siguientes usan su memoria.
        userId.current = response.client.user_id;
        adoptUser(response.client.user_id);
      }
      setThreadId(response.thread_id);
      if (response.contact) setContact(response.contact);
      voice.finishLive(response.turn.answer, response.thread_id);
      if (voiceKey) setVoiceKeys((previous) => ({ ...previous, [response.turn.turn_id]: voiceKey }));
      writeSession(THREAD_KEY, JSON.stringify({ id: response.thread_id, variant }));
      writeThreadHash(response.thread_id);
      setRecent(rememberThread({ id: response.thread_id, variant, title: clean.slice(0, 60) }));
      if (response.status === "pending_approval") {
        setAction(response.pending_action);
        setActionQuestion(response.turn.question);
      } else {
        setTurns((previous) => [...previous, response.turn]);
      }
      setMessage("");
      refreshPreferences();
      refreshObservability();
    } catch (caught) {
      voice.stop();
      report(caught);
    } finally {
      window.clearTimeout(timer);
      controller.current = null;
      setLive(null);
      setBusy(false);
      setReplies((count) => count + 1);
    }
  }

  // Spec 026: avisa a la plataforma del último turno (fuentes, traza) sin cambiar el flujo.
  useEffect(() => {
    onTurn?.(turns.length ? turns[turns.length - 1] : null, threadId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turns, threadId]);

  // Spec 026: el perfil de la plataforma manda; el planificador exige la variante agente.
  useEffect(() => {
    if (externalAudience === "planificador" && variant !== "agent") startOver("agent");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalAudience]);

  // Spec 026: mensaje de otra área («Explicar con el agente», consulta de ejemplo), una sola vez.
  const handledOutbox = useRef<number | null>(null);
  useEffect(() => {
    if (!outbox || handledOutbox.current === outbox.id || busy || action !== null) return;
    if (activeAudience === "planificador" && variant !== "agent") return; // espera el cambio
    handledOutbox.current = outbox.id;
    onOutboxTaken?.(outbox.id);
    if (outbox.kind === "draft") setMessage(outbox.text);
    else void send(outbox.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outbox, busy, action, variant, activeAudience]);

  // Spec 026: «Borrar mi memoria» del panel usa la misma acción con aprobación.
  const lastForget = useRef(forgetRequest ?? 0);
  useEffect(() => {
    if (forgetRequest === undefined || forgetRequest === lastForget.current) return;
    lastForget.current = forgetRequest;
    void forgetPreferences();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forgetRequest]);

  function stopGeneration() {
    controller.current?.abort("user");
  }

  return (
    <div className="chat-view" data-testid="chat-view">
      <div className="console-options" data-testid="chat-controls">
        {technical ? (
          <>
            <label htmlFor="chat-variant">{t.variant}</label>
            <select
              className="select-input"
              id="chat-variant"
              onChange={(event) => startOver(event.target.value as ChatVariant)}
              value={variant}
            >
              {(Object.keys(t.variants) as ChatVariant[]).map((key) => (
                <option key={key} value={key}>
                  {t.variants[key]}
                </option>
              ))}
            </select>
            <button className="btn btn-link" type="button" onClick={() => startOver()}>
              {t.newConversation}
            </button>
            {profileOptions.length > 0 ? (
              <>
                <label htmlFor="chat-profile">{t.profile}</label>
                <select
                  className="select-input"
                  data-testid="profile-select"
                  id="chat-profile"
                  onChange={(event) => chooseProfile(event.target.value)}
                  value={audience ?? ""}
                >
                  <option value="">{t.fromThread}</option>
                  {profileOptions.map((option) => (
                    <option key={option.key} value={option.key}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </>
            ) : null}
          </>
        ) : null}
        <VoiceControls voice={voice} showUnavailable />
        <button
          aria-pressed={!avatarHidden}
          className="btn btn-link"
          data-testid="avatar-toggle"
          onClick={toggleAvatar}
          type="button"
        >
          {avatarHidden ? t.avatarShow : t.avatarHide}
        </button>
        {technical && observability ? (
          <span className="fragments-badge" data-testid="observability">
            {t.traces}{" "}
            {observability.langsmith
              ? `LangSmith (${observability.project ?? t.tracesProject})`
              : t.tracesLog}
          </span>
        ) : null}
        {technical && observability?.vector_store?.[mode] ? (
          <span
            className="fragments-badge"
            data-kind={observability.vector_store[mode].startsWith("Respaldo") ? "warning" : "ok"}
            data-testid="vector-store"
            title={observability.vector_store[mode]}
          >
            {observability.vector_store[mode].startsWith("Respaldo")
              ? t.vectorFallback
              : observability.vector_store[mode].replace("Búsqueda vectorial en ", t.vectors)}
          </span>
        ) : null}
        {technical && observability?.gatekeeper?.state ? (
          <span
            className="fragments-badge"
            data-kind={observability.gatekeeper.state === "no_key" ? "warning" : "ok"}
            data-testid="gatekeeper"
            title={
              observability.gatekeeper.model
                ? t.threshold(observability.gatekeeper.model, String(observability.gatekeeper.route_threshold ?? "—"))
                : undefined
            }
          >
            Jev: {t.gatekeeper[observability.gatekeeper.state] ?? observability.gatekeeper.state}
            {observability.gatekeeper.state === "active" && observability.gatekeeper.model
              ? ` · ${observability.gatekeeper.model}`
              : ""}
          </span>
        ) : null}
      </div>

      {technical && recent.length > 0 ? (
        <nav className="console-options" aria-label={t.recentLabel} data-testid="recent-threads">
          <span>{t.recentPrefix}</span>
          {recent.map((entry) => (
            <button
              aria-current={entry.id === threadId ? "true" : undefined}
              className="btn btn-link"
              disabled={busy}
              key={entry.id}
              onClick={() => void openThread(entry)}
              title={entry.id}
              type="button"
            >
              {entry.title || entry.id.slice(0, 8)} · {t.variants[entry.variant]}
            </button>
          ))}
        </nav>
      ) : null}

      {technical ? (
        <div className="console-options" aria-label={t.demoCasesLabel} data-testid="demo-cases">
          <span>{t.demoCasesPrefix}</span>
          {DEMO_CASES.map((item, index) => (
            <button
              className="chip"
              disabled={busy || action !== null}
              key={item.label}
              onClick={() => setMessage(item.message)}
              type="button"
            >
              {t.demoCases[index] ?? item.label}
            </button>
          ))}
        </div>
      ) : null}

      {technical && (preferences.length > 0 || profile.length > 0) ? (
        <div className="console-options" data-testid="preferences">
          {profile.length > 0 ? (
            <span data-testid="profile">
              {t.profileMemory}{" "}
              {profile.map((item) => `${t.profileShort[item.key]}: ${item.value}`).join(" · ")}
            </span>
          ) : null}
          {preferences.length > 0 ? (
            <span>
              {t.preferencesPrefix}{" "}
              {preferences
                .map((item) => `${t.preferenceShort[item.key] ?? item.key}: ${item.value}`)
                .join(" · ")}
            </span>
          ) : null}
          <button
            className="btn btn-link"
            disabled={busy || action !== null || !threadId}
            onClick={() => void forgetPreferences()}
            type="button"
          >
            {t.forget}
          </button>
        </div>
      ) : null}

      {technical && contact ? <ContactRecordPanel record={contact} /> : null}

      <div className={`chat-layout${avatarHidden ? "" : " chat-layout--avatar"}`}>
        {avatarHidden ? null : (
          <AgentAvatar analyser={voice.analyser} debug={avatarDebug.current} state={avatarState} />
        )}
        <div className="chat-main">
          <ol className="chat-turns" aria-label={t.turnsLabel}>
            <WelcomeMessage conversationStarted={turns.length > 0 || live !== null} voice={voice} />
            {turns.map((turn) => (
              <ChatTurnCard
                firstAudioMs={voiceKeys[turn.turn_id] ? voice.firstAudio[voiceKeys[turn.turn_id]] : undefined}
                key={turn.turn_id}
                onListen={
                  voice.available && !voice.muted
                    ? () => {
                        const key = voice.speak(turn.answer, threadId);
                        if (key) setVoiceKeys((previous) => ({ ...previous, [turn.turn_id]: key }));
                      }
                    : undefined
                }
                technical={technical}
                turn={turn}
              />
            ))}
            {live ? <LiveTurnCard live={live} /> : null}
          </ol>
        </div>
      </div>

      {action ? (
        technical ? (
          <>
            {actionQuestion ? <p className="chat-question">{actionQuestion}</p> : null}
            <ApprovalCard
              action={action}
              busy={busy}
              key={action.action_id}
              onDecide={(decision, args) => void decide(decision, args)}
            />
          </>
        ) : (
          <QuickReplies
            action={action}
            busy={busy}
            key={action.action_id}
            onDecide={(decision) => void decide(decision)}
          />
        )
      ) : null}

      <form className="console-form" onSubmit={(event) => void submit(event)}>
        <div className="field">
          <label htmlFor="chat-message">{t.messageLabel}</label>
          <textarea
            className="question-input"
            data-testid="chat-input"
            id="chat-message"
            maxLength={MAX_CHARS}
            onChange={(event) => {
              setMessage(event.target.value);
              if (!event.target.value.trim()) pendingInput.current = null;
            }}
            disabled={!technical && action !== null}
            placeholder={
              !technical && action !== null
                ? t.placeholderAnswer
                : t.placeholder
            }
            value={message}
          />
          <div className="console-options">
            <span>{t.characters(message.length, MAX_CHARS)}</span>
          </div>
        </div>
        <MicButton dictation={dictation} disabled={!technical && action !== null} />
        <button
          className="btn btn-accent"
          data-testid="chat-send"
          disabled={busy || action !== null}
          type="submit"
        >
          {busy
            ? t.sending
            : action
              ? technical
                ? t.decidePending
                : t.answerAbove
              : t.send}
        </button>
        {busy && live ? (
          <button
            className="btn btn-link"
            data-testid="chat-stop"
            onClick={stopGeneration}
            type="button"
          >
            {t.stop}
          </button>
        ) : null}
      </form>

      {error ? (
        <div className="console-message" data-kind="error" role="alert">
          {error.message}
        </div>
      ) : null}
    </div>
  );
}
