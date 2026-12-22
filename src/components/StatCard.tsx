interface StatCardProps {
  title: string;
  value: string;
  note?: string;
  warning?: boolean;
}

/** Highlighted figure with a label, used in the summary grids. */
export function StatCard({ title, value, note, warning = false }: StatCardProps) {
  const tone = warning ? "border-warn-line bg-warn-bg text-warn" : "border-line bg-white";
  return (
    <div className={`flex flex-col gap-2 rounded-xl border p-5 ${tone}`}>
      <div className="text-sm text-muted">{title}</div>
      <div className="text-2xl font-bold">{value}</div>
      {note && <div className="text-xs text-muted">{note}</div>}
    </div>
  );
}
