"use client";

import { useState, type ReactNode } from "react";

type TabId = "summary" | "expenses";

const TABS: { id: TabId; label: string }[] = [
  { id: "summary", label: "Resumen" },
  { id: "expenses", label: "Gastos de la propiedad" },
];

/** Two tabs. Both panels stay mounted, so switching does not lose anything. */
export default function PropertyTabs({
  summary,
  expenses,
}: {
  summary: ReactNode;
  expenses: ReactNode;
}) {
  const [tab, setTab] = useState<TabId>("summary");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-2 border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm ${
              tab === t.id
                ? "border-accent font-semibold text-accent"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div hidden={tab !== "summary"}>{summary}</div>
      <div hidden={tab !== "expenses"}>{expenses}</div>
    </div>
  );
}
