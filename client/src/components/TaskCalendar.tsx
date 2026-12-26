import { useState } from "react";
import type { Task } from "../types";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pad = (n: number) => String(n).padStart(2, "0");
const NAV = "rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold";

type Props = {
  tasks: Task[];
  onSelect: (task: Task) => void;
};

export default function TaskCalendar({ tasks, onSelect }: Props) {
  const [month, setMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const year = month.getFullYear();
  const m = month.getMonth();
  const blanks = month.getDay();
  const totalDays = new Date(year, m + 1, 0).getDate();
  const move = (step: number) => setMonth(new Date(year, m + step, 1));

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <button type="button" className={NAV} onClick={() => move(-1)}>
          Previous
        </button>
        <h3 className="text-sm font-bold text-slate-900">
          {month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
        </h3>
        <button type="button" className={NAV} onClick={() => move(1)}>
          Next
        </button>
      </div>

      <div className="grid min-w-[640px] grid-cols-7 gap-1">
        {DAYS.map((d) => (
          <div key={d} className="py-1 text-center text-xs font-semibold text-slate-500">
            {d}
          </div>
        ))}

        {Array.from({ length: blanks }, (_, i) => (
          <div key={`blank-${i}`} />
        ))}

        {Array.from({ length: totalDays }, (_, i) => {
          const day = i + 1;
          const key = `${year}-${pad(m + 1)}-${pad(day)}`;
          const dayTasks = tasks.filter((t) => t.dueDate?.slice(0, 10) === key);

          return (
            <div key={key} className="min-h-24 min-w-0 rounded-lg border border-slate-200 p-1.5">
              <p className="text-xs text-slate-500">{day}</p>
              {dayTasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  title={t.title}
                  onClick={() => onSelect(t)}
                  className={`mt-1 block w-full truncate rounded px-1.5 py-0.5 text-left text-[11px] font-medium ${
                    t.status === "DONE"
                      ? "bg-emerald-50 text-emerald-700 line-through"
                      : "bg-indigo-50 text-indigo-700"
                  }`}
                >
                  {t.title}
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}