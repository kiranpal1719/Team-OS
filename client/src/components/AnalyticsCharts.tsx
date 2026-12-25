import type { WorkspaceStats } from "../types";

const STATUSES = [
  { key: "BACKLOG", label: "Backlog", color: "#94a3b8" },
  { key: "TODO", label: "To Do", color: "#0ea5e9" },
  { key: "IN_PROGRESS", label: "In Progress", color: "#6366f1" },
  { key: "IN_REVIEW", label: "In Review", color: "#f59e0b" },
  { key: "DONE", label: "Done", color: "#10b981" },
];

const PRIORITIES = [
  { key: "HIGH", label: "High", color: "#f43f5e" },
  { key: "MEDIUM", label: "Medium", color: "#f59e0b" },
  { key: "LOW", label: "Low", color: "#10b981" },
];

const CARD = "rounded-2xl border border-slate-200 bg-white p-5";

export default function AnalyticsCharts({ stats }: { stats: WorkspaceStats }) {
  const { total, completed, overdue, byStatus, byPriority } = stats;
  const percent = (n: number) => (total ? (n / total) * 100 : 0);

  let start = 0;
  const slices = STATUSES.map(({ key, color }) => {
    const end = start + percent(byStatus[key] ?? 0);
    const slice = `${color} ${start}% ${end}%`;
    start = end;
    return slice;
  });

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className={CARD}>
        <h3 className="text-sm font-semibold text-slate-900">Tasks by status</h3>
        <div
          className="mx-auto my-4 h-36 w-36 rounded-full"
          style={{ background: total ? `conic-gradient(${slices.join(", ")})` : "#e2e8f0" }}
          role="img"
          aria-label="Pie chart of tasks by status"
        />
        {STATUSES.map((s) => (
          <p key={s.key} className="flex items-center gap-2 text-xs text-slate-600">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
            {s.label}
            <span className="ml-auto font-semibold">{byStatus[s.key] ?? 0}</span>
          </p>
        ))}
      </div>

      <div className={CARD}>
        <h3 className="text-sm font-semibold text-slate-900">Tasks by priority</h3>
        <div className="mt-4 space-y-4">
          {PRIORITIES.map((p) => (
            <div key={p.key}>
              <div className="mb-1 flex justify-between text-xs text-slate-600">
                <span>{p.label}</span>
                <span className="font-semibold">{byPriority[p.key] ?? 0}</span>
              </div>
              <div className="h-3 rounded-full bg-slate-100">
                <div
                  className="h-3 rounded-full"
                  style={{ width: `${percent(byPriority[p.key] ?? 0)}%`, background: p.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={CARD}>
        <h3 className="text-sm font-semibold text-slate-900">Progress</h3>
        <p className="mt-4 text-4xl font-bold text-slate-900">
          {Math.round(percent(completed))}%
        </p>
        <p className="text-xs text-slate-500">
          {completed} of {total} tasks completed
        </p>
        <div className="mt-3 h-3 rounded-full bg-slate-100">
          <div className="h-3 rounded-full bg-emerald-500" style={{ width: `${percent(completed)}%` }} />
        </div>
        <p className="mt-5 text-sm font-semibold text-rose-600">{overdue} overdue tasks</p>
      </div>
    </div>
  );
}