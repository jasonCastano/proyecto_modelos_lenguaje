import { messagesFor, useT } from "../i18n";
import type { ContactRecord, ContactTurn, Sentiment } from "../lib/types";

// Etiquetas del registro del contacto (spec 019 y 020): t.agent.contact en i18n/messages/agent.ts.

/**
 * «saludo → charla ◆ → mínimo ↺ → fuera de tema ✂1»: ◆ marca un puente, ↺ una respuesta de respaldo
 * y ✂N las frases descartadas en la revisión (spec 021).
 */
export function actsTrail(acts: ContactTurn[]): string {
  const labels = messagesFor().agent.contact.acts_;
  return acts
    .map((turn) => {
      const cut = turn.discarded ? ` ✂${turn.discarded}` : "";
      const marks = `${turn.bridged ? " ◆" : ""}${turn.reviewed === "fallback" ? " ↺" : ""}${cut}`;
      return `${labels[turn.act] ?? turn.act}${marks}`;
    })
    .join(" → ");
}

/** Evolución emocional sin repeticiones seguidas: «frustrado → satisfecho». */
export function sentimentTrail(sentiments: Sentiment[]): string {
  const labels = messagesFor().agent.contact.sentiments;
  const trail: string[] = [];
  for (const sentiment of sentiments) {
    const label = labels[sentiment] ?? sentiment;
    if (trail[trail.length - 1] !== label) trail.push(label);
  }
  return trail.join(" → ");
}

/**
 * Registro del contacto, como el CRM de un agente de call center: solicitudes con su categoría y
 * estado, evolución emocional y motivo. Solo aparece en la vista técnica y no contiene datos
 * personales (el servidor guarda únicamente etiquetas controladas).
 */
export function ContactRecordPanel({ record }: { record: ContactRecord }) {
  const t = useT().agent.contact;
  return (
    <section aria-label={t.title} className="contact-record" data-testid="contact-record">
      <header className="contact-record-header">
        <strong>{t.title}</strong>
        <span className="fragments-badge" data-kind={record.resolved ? "ok" : "warning"}>
          {record.resolved ? t.resolved : t.pending}
        </span>
        {record.crisis ? (
          <span className="fragments-badge" data-kind="warning">
            {t.crisis}
          </span>
        ) : null}
        {record.hostile_turns > 0 ? (
          <span className="fragments-badge" data-kind="warning">
            {t.hostile(record.hostile_turns)}
          </span>
        ) : null}
      </header>
      <p className="contact-record-line">
        <span>{t.turns(record.turns)}</span>
        <span data-testid="contact-sentiments">{t.emotion(sentimentTrail(record.sentiments))}</span>
        {record.motive.length > 0 ? <span>{t.motive(record.motive.join(", "))}</span> : null}
      </p>
      {record.acts && record.acts.length > 0 ? (
        <p className="contact-record-line" data-testid="contact-acts">
          <span>{t.acts(actsTrail(record.acts))}</span>
        </p>
      ) : null}
      <ul className="contact-record-requests">
        {record.requests.map((request, index) => (
          <li data-status={request.status} key={`${request.turn}-${index}`}>
            <span className="contact-record-turn">T{request.turn}</span> {t.categories[request.category]} ·{" "}
            {request.topic} · <em>{t.statuses[request.status]}</em>
          </li>
        ))}
      </ul>
    </section>
  );
}
