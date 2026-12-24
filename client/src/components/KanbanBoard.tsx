
import type { Task, TaskStatus, TaskType } from "../types";

const COLUMNS: {
  status: TaskStatus;
  title: string;
  dotClass: string;
}[] = [
  { status: "TODO", title: "To Do", dotClass: "bg-slate-400" },
  { status: "IN_PROGRESS", title: "In Progress", dotClass: "bg-indigo-500" },
  { status: "DONE", title: "Completed", dotClass: "bg-emerald-500" },
];

const TASK_TYPE_STYLES: Record<TaskType, string> = {
  TASK: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  BUG: "bg-rose-50 text-rose-700 ring-rose-200",
  STORY: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

type Props = {
  tasks: Task[];
  canDelete: boolean;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onDelete: (taskId: string) => void;
  onOpenComments: (task: Task) => void;
};

export default function KanbanBoard({
  tasks,
  canDelete,
  onStatusChange,
  onDelete,
  onOpenComments,
}: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter(
          (t) => t.status === col.status
        );

        return (
          <div
            key={col.status}
            className="flex min-h-[300px] flex-col rounded-2xl border border-slate-200/90 bg-slate-50/80 p-3.5"
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${col.dotClass}`} />

                <h3 className="text-xs font-bold tracking-wide text-slate-800 uppercase">
                  {col.title}
                </h3>
              </div>

              <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                {colTasks.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {colTasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs transition hover:border-indigo-200"
                >
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ring-inset ${
                        TASK_TYPE_STYLES[task.taskType || "TASK"]
                      }`}
                    >
                      {task.taskType || "TASK"}
                    </span>

                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                      {task.priority}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-slate-900">
                    {task.title}
                  </p>

                  {task.description && (
                    <p className="mt-1 text-xs text-slate-500">
                      {task.description}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                    <select
                      value={task.status}
                      onChange={(e) =>
                        onStatusChange(
                          task.id,
                          e.target.value as TaskStatus
                        )
                      }
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 outline-none focus:border-indigo-500"
                    >
                      <option value="TODO">TODO</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="DONE">DONE</option>
                    </select>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenComments(task)}
                        className="rounded-md px-2 py-1 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50"
                      >
                        Comments
                      </button>

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(task.id)}
                          className="rounded-md px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {colTasks.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-200 bg-white/60 py-8 text-center text-xs text-slate-400">
                  No tasks in {col.title}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
