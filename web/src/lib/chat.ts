import { messagesFor } from "../i18n";
import { languageField, request, withApiLanguage } from "./api";
import {
  ApiClientError,
  type ChatStreamEvent,
} from "./types";
import type {
  ChatResponse,
  ChatVariant,
  InputMeta,
  MemoryView,
  Mode,
  PendingAction,
  ProfileOption,
  ThreadView,
} from "./types";

export interface SendChatInput {
  message: string;
  threadId: string | null;
  userId: string;
  variant: ChatVariant;
  mode: Mode;
  /** Spec 023: metadatos del dictado (solo si el mensaje vino de una transcripción). */
  input?: InputMeta | null;
  /** Spec 025: perfil elegido en la vista técnica (null = el del hilo). */
  profile?: string | null;
}

export function sendChat(input: SendChatInput, signal?: AbortSignal): Promise<ChatResponse> {
  return request<ChatResponse>("/chat", {
    method: "POST",
    body: JSON.stringify({
      thread_id: input.threadId,
      user_id: input.userId,
      message: input.message,
      variant: input.variant,
      mode: input.mode,
      ...(input.input ? { input: input.input } : {}),
      ...(input.profile ? { profile: input.profile } : {}),
      ...languageField(),
    }),
    signal,
  });
}

export function getThread(threadId: string, signal?: AbortSignal): Promise<ThreadView> {
  return request<ThreadView>(`/threads/${encodeURIComponent(threadId)}`, { signal });
}

export function resumeThread(
  threadId: string,
  actionId: string,
  decision: NonNullable<PendingAction["decision"]>,
  args?: Record<string, unknown>,
): Promise<ChatResponse> {
  return request<ChatResponse>(`/threads/${encodeURIComponent(threadId)}/resume`, {
    method: "POST",
    body: JSON.stringify({
      action_id: actionId,
      decision,
      ...(args ? { args } : {}),
      ...languageField(),
    }),
  });
}

export function getMemory(userId: string): Promise<MemoryView> {
  return request<MemoryView>(`/memory/${encodeURIComponent(userId)}`);
}

export function deleteMemory(
  userId: string,
  threadId: string,
): Promise<{ status: "pending_approval"; thread_id: string; pending_action: PendingAction }> {
  return request(`/memory/${encodeURIComponent(userId)}?thread_id=${encodeURIComponent(threadId)}`, {
    method: "DELETE",
  });
}

function parseBlock(block: string): ChatStreamEvent | null {
  const data = block
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trimStart())
    .join("\n");
  if (!data) return null;
  try {
    return JSON.parse(data) as ChatStreamEvent;
  } catch {
    return null;
  }
}

/** Tiempo máximo de una respuesta en streaming antes de cancelarla (ms). */
export const STREAM_TIMEOUT_MS = 90_000;

/** Error por cancelación: el usuario detuvo la generación o se agotó el tiempo. */
function abortError(signal: AbortSignal | undefined): ApiClientError {
  const timedOut = signal?.reason === "timeout";
  return new ApiClientError({
    code: timedOut ? "timeout" : "cancelled",
    message: timedOut ? messagesFor().agent.network.timeout : messagesFor().agent.network.cancelled,
    retryable: true,
    action: "reintentar",
  });
}

/**
 * Conversación en streaming (SSE sobre `fetch`): llama a `onEvent` con la ruta, la recuperación y
 * cada token, y resuelve con la respuesta final validada (la misma de `POST /api/chat`).
 */
export async function streamChat(
  input: SendChatInput,
  onEvent: (event: ChatStreamEvent) => void,
  signal?: AbortSignal,
): Promise<ChatResponse> {
  let response: Response;
  try {
    response = await fetch(`/api${withApiLanguage("/chat/stream")}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
      body: JSON.stringify({
        thread_id: input.threadId,
        user_id: input.userId,
        message: input.message,
        variant: input.variant,
        mode: input.mode,
        ...(input.input ? { input: input.input } : {}),
        ...(input.profile ? { profile: input.profile } : {}),
        ...languageField(),
      }),
      signal,
    });
  } catch {
    if (signal?.aborted) throw abortError(signal);
    throw new ApiClientError({
      code: "network_error",
      message: messagesFor().agent.network.connection,
      retryable: true,
      action: "reintentar",
    });
  }
  if (!response.ok || !response.body) {
    const payload = (await response.json().catch(() => null)) as {
      error?: { code: string; message: string; retryable: boolean; action: string };
    } | null;
    if (!payload?.error && response.status === 404) {
      // Solo un servidor sin la ruta de streaming justifica caer a POST /api/chat.
      throw new ApiClientError({
        code: "stream_unavailable",
        message: messagesFor().agent.network.streamUnavailable,
        retryable: true,
        action: "reintentar",
      });
    }
    throw new ApiClientError(
      payload?.error ?? {
        code: "http_error",
        message: messagesFor().agent.network.http,
        retryable: response.status >= 500,
        action: response.status >= 500 ? "reintentar" : "revisar",
      },
    );
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let final: ChatResponse | null = null;
  for (;;) {
    let chunk: ReadableStreamReadResult<Uint8Array>;
    try {
      chunk = await reader.read();
    } catch {
      if (signal?.aborted) throw abortError(signal);
      throw new ApiClientError({
        code: "stream_incomplete",
        message: messagesFor().agent.network.incomplete,
        retryable: true,
        action: "reintentar",
      });
    }
    const { done, value } = chunk;
    buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done });
    let boundary = buffer.indexOf("\n\n");
    while (boundary >= 0) {
      const event = parseBlock(buffer.slice(0, boundary));
      buffer = buffer.slice(boundary + 2);
      boundary = buffer.indexOf("\n\n");
      if (!event) continue;
      onEvent(event);
      if (event.event === "done") final = event.response;
      if (event.event === "error") {
        throw new ApiClientError({
          code: event.error.code,
          message: event.error.message,
          retryable: true,
          action: "reintentar",
        });
      }
    }
    if (done) break;
  }
  if (!final) {
    throw new ApiClientError({
      code: "stream_incomplete",
      message: messagesFor().agent.network.incomplete,
      retryable: true,
      action: "reintentar",
    });
  }
  return final;
}

export interface ObservabilityStatus {
  langsmith: boolean;
  project: string | null;
  structured_log: string | null;
  adversarial_corpus?: boolean;
  /** Búsqueda vectorial por modo: «Búsqueda vectorial en Qdrant …» o «Respaldo numpy: …». */
  vector_store?: Record<string, string>;
  /** Spec 022: estado del gatekeeper Jev (sin secretos). */
  gatekeeper?: GatekeeperStatus;
}

export interface GatekeeperStatus {
  state: "disabled" | "simulated" | "no_key" | "active";
  model?: string;
  route_threshold?: number;
  signals?: string[];
}

/** Spec 025: perfiles de la plataforma y si este usuario puede usar cada uno. */
export function getProfiles(userId: string): Promise<ProfileOption[]> {
  return request<ProfileOption[]>(`/profiles?user_id=${encodeURIComponent(userId)}`);
}

export function getObservability(mode?: "demo" | "real"): Promise<ObservabilityStatus> {
  return request<ObservabilityStatus>(mode ? `/observability?mode=${mode}` : "/observability");
}
