import { useT } from "../i18n";
import type { TaskKind } from "../lib/types";

const TAB_IDS: TaskKind[] = ["qa", "summary", "faq", "chat"];

export function TaskTabs({
  task,
  onChange,
}: {
  task: TaskKind;
  onChange: (task: TaskKind) => void;
}) {
  const e = useT().evidence;
  const tabs = TAB_IDS.map((id) => ({ id, ...e.tabs[id] }));
  return (
    <div className="task-tabs" role="tablist" aria-label={e.tabsLabel}>
      {tabs.map((tab) => (
        <button
          aria-selected={task === tab.id}
          className="task-tab"
          id={`tab-${tab.id}`}
          key={tab.id}
          onClick={() => onChange(tab.id)}
          role="tab"
          tabIndex={task === tab.id ? 0 : -1}
          type="button"
        >
          {tab.label}
          <span className="sr-only"> — {tab.hint}</span>
        </button>
      ))}
    </div>
  );
}
