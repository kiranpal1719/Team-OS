import type { Task, TaskStatus, TaskType } from "../types";

const COLUMNS: {
  status: TaskStatus;
  title: string;
  dotClass: string;
}[] = [
  {
    status: "BACKLOG",
    title: "Backlog",
    dotClass: "bg-slate-400",
  },
  {
    status: "TODO",
    title: "To Do",
    dotClass: "bg-sky-500",
  },
  {
    status: "IN_PROGRESS",
    title: "In Progress",
    dotClass: "bg-indigo-500",
  },
  {
    status: "IN_REVIEW",
    title: "In Review",
    dotClass: "bg-amber-500",
  },
  {
    status: "DONE",
    title: "Done",
    dotClass: "bg-emerald-500",
  },
];

const TASK_TYPE_STYLES: Record<TaskType, string> = {
  TASK: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  BUG: "bg-rose-50 text-rose-700 ring-rose-200",
  STORY: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

const PRIORITY_STYLES = {
  HIGH: "bg-rose-50 text-rose-700",
  MEDIUM: "bg-amber-50 text-amber-700",
  LOW: "bg-emerald-50 text-emerald-700",
};

function formatDate(date?: string | null) {
  if (!date) return "No due date";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Invalid date";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function isOverdue(date?: string | null, status?: TaskStatus) {
  if (!date || status === "DONE") return false;

  const due = new Date(date);

  if (Number.isNaN(due.getTime())) return false;

  due.setHours(23, 59, 59, 999);

  return due.getTime() < Date.now();
}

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
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-5 md:grid-cols-2">
      {COLUMNS.map((column) => {
        const columnTasks = tasks.filter(
          (task) => task.status === column.status
        );

        return (
          <div
            key={column.status}
            className="flex min-h-[300px] min-w-0 flex-col rounded-2xl border border-slate-200/90 bg-slate-50/80 p-3.5"
          >
            {/* Column Header */}
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${column.dotClass}`}
                />

                <h3 className="text-xs font-bold tracking-wide text-slate-800 uppercase">
                  {column.title}
                </h3>
              </div>

              <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                {columnTasks.length}
              </span>
            </div>

            {/* Task Cards */}
            <div className="flex-1 space-y-2.5">
              {columnTasks.map((task) => {
                const overdue = isOverdue(task.dueDate, task.status);

                return (
                  <div
                    key={task.id}
                    className="rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs transition hover:border-indigo-200"
                  >
                    {/* Type and Priority */}
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ring-inset ${
                          TASK_TYPE_STYLES[task.taskType || "TASK"]
                        }`}
                      >
                        {task.taskType || "TASK"}
                      </span>

                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                          PRIORITY_STYLES[task.priority]
                        }`}
                      >
                        {task.priority}
                      </span>
                    </div>

                    {/* Title */}
                    <p className="text-sm font-semibold text-slate-900">
                      {task.title}
                    </p>

                    {/* Description */}
                    {task.description && (
                      <p className="mt-1 line-clamp-3 text-xs text-slate-500">
                        {task.description}
                      </p>
                    )}

                    {/* Project */}
                    {task.projectName && (
                      <p className="mt-2 text-[11px] text-slate-400">
                        {task.projectEmoji} {task.projectName}
                      </p>
                    )}

                    {/* Assignee and Due Date */}
                    <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5">
                      <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                        <span className="font-semibold text-slate-700">
                          Assignee:
                        </span>
                        <span className="truncate">
                          {task.assigneeName ?? "Unassigned"}
                        </span>
                      </p>

                      <p
                        className={`text-[11px] ${
                          overdue
                            ? "font-semibold text-rose-600"
                            : "text-slate-500"
                        }`}
                      >
                        <span className="font-semibold text-slate-700">
                          Due:
                        </span>{" "}
                        {formatDate(task.dueDate)}
                        {overdue && " · Overdue"}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <select
                        value={task.status}
                        onChange={(e) =>
                          onStatusChange(
                            task.id,
                            e.target.value as TaskStatus
                          )
                        }
                        className="max-w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 outline-none focus:border-indigo-500"
                        aria-label={`Change status for ${task.title}`}
                      >
                        {COLUMNS.map((option) => (
                          <option
                            key={option.status}
                            value={option.status}
                          >
                            {option.title}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-1">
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
                );
              })}

              {columnTasks.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-200 bg-white/60 py-8 text-center text-xs text-slate-400">
                  No tasks in {column.title}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}