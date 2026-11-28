import { useState, type FormEvent } from "react";

import { useRag } from "../hooks/useRag";
import { useT } from "../i18n";
import type { HealthStatus } from "../lib/types";
import { AnswerPanel } from "./AnswerPanel";
import { ChatView } from "./ChatView";
import { DemoBanner } from "./DemoBanner";
import { FaqResults } from "./FaqResults";
import { TaskTabs } from "./TaskTabs";

export function RagConsole({ health }: { health: HealthStatus | null }) {
  const rag = useRag();
  const e = useT().evidence;
  const [question, setQuestion] = useState("");
  const [pack, setPack] = useState<"8000" | "32000">("8000");
  const [limit, setLimit] = useState(12);
  const [formError, setFormError] = useState<string | null>(null);

  const statusState =
    rag.mode === "demo"
      ? "demo"
      : health?.ok
        ? "ready"
        : health
          ? "warning"
          : "waiting";
  const statusText =
    rag.mode === "demo"
      ? e.statusDemo
      : health?.ok
        ? e.statusReady
        : health
          ? e.statusWarning
          : e.statusWaiting;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    if (rag.task === "qa") {
      const clean = question.trim();
      if (!clean) {
        setFormError(e.errorEmptyQuestion);
        return;
      }
      if (clean.length > 500) {
        setFormError(e.errorLongQuestion);
        return;
      }
      void rag.ask(clean);
      return;
    }
    if (rag.task === "summary") {
      void rag.summarize(pack);
      return;
    }
    void rag.faq(limit);
  }

  return (
    <section className="section console-section" id="consola" aria-labelledby="console-title">
      <div className="console-frame" data-testid="rag-console">
        <div className="console-head">
          <div>
            <p className="console-kicker">{e.consoleKicker}</p>
            <h2 className="console-title" id="console-title">
              {e.consoleTitle}
            </h2>
            <p className="console-subtitle">{e.consoleSubtitle}</p>
          </div>
          <span className="console-status" data-state={statusState}>
            {statusText}
          </span>
        </div>

        <DemoBanner
          health={health}
          mode={rag.mode}
          onEnableDemo={() => rag.setMode("demo")}
          onUseReal={() => rag.setMode("real")}
        />

        <TaskTabs
          task={rag.task}
          onChange={(task) => {
            rag.setTask(task);
            setFormError(null);
          }}
        />

        {rag.task === "chat" ? <ChatView mode={rag.mode} /> : null}

        {rag.task !== "chat" ? (
          <form className="console-form" onSubmit={submit}>
            {rag.task === "qa" ? (
              <div className="field">
                <label htmlFor="question">{e.questionLabel}</label>
                <textarea
                  className="question-input"
                  data-testid="question-input"
                  id="question"
                  maxLength={500}
                  onChange={(event) => setQuestion(event.target.value)}
                  placeholder={e.questionPlaceholder}
                  value={question}
                />
                <div className="console-options">
                  <span>{e.questionCount(question.length)}</span>
                </div>
              </div>
            ) : null}

            {rag.task === "summary" ? (
              <div className="field">
                <label htmlFor="pack">{e.packLabel}</label>
                <select
                  className="select-input"
                  id="pack"
                  onChange={(event) => setPack(event.target.value as "8000" | "32000")}
                  value={pack}
                >
                  <option value="8000">{e.pack8000}</option>
                  <option value="32000">{e.pack32000}</option>
                </select>
              </div>
            ) : null}

            {rag.task === "faq" ? (
              <div className="field">
                <label htmlFor="limit">{e.limitLabel}</label>
                <select
                  className="select-input"
                  id="limit"
                  onChange={(event) => setLimit(Number(event.target.value))}
                  value={limit}
                >
                  {Array.from({ length: 11 }, (_, index) => index + 10).map((value) => (
                    <option key={value} value={value}>
                      {e.limitOption(value)}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <button
              className="btn btn-accent"
              data-testid="ask-button"
              disabled={rag.status === "submitting"}
              type="submit"
            >
              {rag.status === "submitting"
                ? e.submitting
                : rag.task === "qa"
                  ? e.submitQa
                  : rag.task === "summary"
                    ? e.submitSummary
                    : e.submitFaq}
            </button>
          </form>
        ) : null}

        {formError ? (
          <div className="console-message" data-kind="error" role="alert">
            {formError}
          </div>
        ) : null}

        {rag.task === "faq" ? <FaqResults items={rag.faqItems} /> : null}

        {rag.task !== "faq" && rag.task !== "chat" ? (
          <AnswerPanel
            answer={rag.answer}
            error={rag.error}
            onDemo={() => rag.setMode("demo")}
            onRetry={rag.retry}
            status={rag.status}
          />
        ) : null}

        {rag.task === "faq" && rag.status === "submitting" ? (
          <div className="console-message" role="status">
            {e.faqGenerating}
          </div>
        ) : null}
      </div>
    </section>
  );
}
