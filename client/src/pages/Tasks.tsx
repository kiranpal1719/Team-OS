import { useState, type FormEvent, type ReactNode } from "react";
import { useParams } from "react-router-dom";

import KanbanBoard from "../components/KanbanBoard";
import TaskCalendar from "../components/TaskCalendar";
import TaskCommentsDrawer from "../components/TaskCommentsDrawer";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import WorkspaceLayout from "../components/WorkspaceLayout";

import { useProjects } from "../hooks/useProjects";
import {
  useCreateTask,
  useDeleteTask,
  useTasks,
  useUpdateTaskStatus,
  useWorkspaceMembers,
} from "../hooks/useTasks";
import { useWorkspace } from "../hooks/useWorkspaces";
import { getErrorMessage } from "../lib/api";

import type { Task, TaskPriority, TaskStatus, TaskType } from "../types";

const STATUSES: { value: TaskStatus; label: string }[] = [
  { value: "BACKLOG", label: "Backlog" },
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "DONE", label: "Done" },
];

const VIEWS = [
  { value: "table", label: "List / Table" },
  { value: "kanban", label: "Kanban Board" },
  { value: "calendar", label: "Calendar" },
] as const;

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  HIGH: "bg-rose-50 text-rose-700",
  MEDIUM: "bg-amber-50 text-amber-700",
  LOW: "bg-emerald-50 text-emerald-700",
};

const TYPE_STYLES: Record<TaskType, string> = {
  TASK: "bg-indigo-50 text-indigo-700",
  BUG: "bg-rose-50 text-rose-700",
  STORY: "bg-emerald-50 text-emerald-700",
};

const FIELD =
  "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500";
const CARD = "rounded-2xl border border-slate-200 bg-white p-4";

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className={FIELD}>
        {children}
      </select>
    </label>
  );
}

function Badge({ text, style }: { text: string; style: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${style}`}>
      {text}
    </span>
  );
}

function DueDate({ task }: { task: Task }) {
  if (!task.dueDate) return <span>No due date</span>;

  const due = new Date(task.dueDate);
  const end = new Date(due);
  end.setHours(23, 59, 59, 999);
  const overdue = task.status !== "DONE" && end.getTime() < Date.now();

  return (
    <span className={overdue ? "font-semibold text-rose-600" : ""}>
      {due.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
      {overdue && " (Overdue)"}
    </span>
  );
}

export default function Tasks() {
  const { workspaceId = "" } = useParams();

  const workspace = useWorkspace(workspaceId);
  const projects = useProjects(workspaceId);
  const members = useWorkspaceMembers(workspaceId);

  const [viewMode, setViewMode] = useState<"table" | "kanban" | "calendar">("table");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "">("");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "">("");
  const [projectFilter, setProjectFilter] = useState("");
  const [search, setSearch] = useState("");

  const [title, setTitle] = useState("");
  const [projectId, setProjectId] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("MEDIUM");
  const [taskType, setTaskType] = useState<TaskType>("TASK");
  const [assignee, setAssignee] = useState("");
  const [dueDate, setDueDate] = useState("");

  const tasksQuery = useTasks(workspaceId, {
    page,
    limit: viewMode === "table" ? 8 : 500,
    status: statusFilter,
    priority: priorityFilter,
    projectId: projectFilter,
    search,
  });

  const createTask = useCreateTask(workspaceId);
  const updateStatus = useUpdateTaskStatus(workspaceId);
  const deleteTask = useDeleteTask(workspaceId);

  const canDelete =
    workspace.data?.role === "OWNER" || workspace.data?.role === "ADMIN";
  const effectiveProjectId = projectId || projects.data?.[0]?.id || "";
  const tasks = tasksQuery.data?.tasks ?? [];
  const pagination = tasksQuery.data;

  const onCreate = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!effectiveProjectId || !title.trim()) return;

    createTask.mutate(
      {
        title: title.trim(),
        projectId: effectiveProjectId,
        priority,
        taskType,
        assignee: assignee || null,
        dueDate: dueDate || null,
      },
      {
        onSuccess: () => {
          setTitle("");
          setPriority("MEDIUM");
          setTaskType("TASK");
          setAssignee("");
          setDueDate("");
          setPage(1);
        },
      }
    );
  };

  const changeStatus = (taskId: string, status: TaskStatus) =>
    updateStatus.mutate({ taskId, status });

  const removeTask = (taskId: string) =>
    deleteTask.mutate(taskId, {
      onSuccess: () => {
        if (selectedTask?.id === taskId) setSelectedTask(null);
      },
    });

  const statusSelect = (task: Task) => (
    <select
      value={task.status}
      onChange={(e) => changeStatus(task.id, e.target.value as TaskStatus)}
      className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-semibold"
    >
      {STATUSES.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </select>
  );

  const actions = (task: Task) => (
    <div className="inline-flex gap-3 text-xs font-semibold">
      <button type="button" onClick={() => setSelectedTask(task)} className="text-indigo-600">
        Comments
      </button>
      {canDelete && (
        <button type="button" onClick={() => removeTask(task.id)} className="text-rose-600">
          Delete
        </button>
      )}
    </div>
  );

  return (
    <WorkspaceLayout>
      <div className="space-y-4">
        <form onSubmit={onCreate} className={`${CARD} grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end`}>
          <Input
            label="Naya task"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title likho..."
            required
          />
          <Select label="Project" value={effectiveProjectId} onChange={setProjectId}>
            <option value="">Select project</option>
            {projects.data?.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </Select>
          <Select label="Priority" value={priority} onChange={(v) => setPriority(v as TaskPriority)}>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </Select>
          <Select label="Task Type" value={taskType} onChange={(v) => setTaskType(v as TaskType)}>
            <option value="TASK">Task</option>
            <option value="BUG">Bug</option>
            <option value="STORY">Story</option>
          </Select>
          <Select label="Assignee" value={assignee} onChange={setAssignee}>
            <option value="">Unassigned</option>
            {members.data?.map((m) => (
              <option key={m.userId} value={m.userId}>
                {m.name} ({m.role})
              </option>
            ))}
          </Select>
          <label className="block text-sm font-medium text-slate-700">
            Due Date
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={FIELD} />
          </label>
          <Button
            type="submit"
            loading={createTask.isPending}
            disabled={!effectiveProjectId || !title.trim()}
            className="w-full"
          >
            Add Task
          </Button>
        </form>

        {createTask.isError && (
          <p className="text-sm text-red-600">{getErrorMessage(createTask.error)}</p>
        )}
        {members.isError && (
          <p className="text-sm text-amber-700">Team members load nahi ho paaye.</p>
        )}

        <div className={`${CARD} space-y-3`}>
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {VIEWS.map((view) => (
              <button
                key={view.value}
                type="button"
                onClick={() => {
                  setViewMode(view.value);
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                  viewMode === view.value ? "bg-white text-slate-900" : "text-slate-500"
                }`}
              >
                {view.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label="Search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Task search..."
            />
            <Select
              label="Status"
              value={statusFilter}
              onChange={(v) => {
                setStatusFilter(v as TaskStatus | "");
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </Select>
            <Select
              label="Priority"
              value={priorityFilter}
              onChange={(v) => {
                setPriorityFilter(v as TaskPriority | "");
                setPage(1);
              }}
            >
              <option value="">All priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </Select>
            <Select
              label="Project"
              value={projectFilter}
              onChange={(v) => {
                setProjectFilter(v);
                setPage(1);
              }}
            >
              <option value="">All projects</option>
              {projects.data?.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </Select>
          </div>
        </div>

        {tasksQuery.isLoading ? (
          <p className={`${CARD} text-center text-sm text-slate-500`}>Loading tasks...</p>
        ) : tasksQuery.isError ? (
          <p className={`${CARD} text-center text-sm text-red-600`}>
            {getErrorMessage(tasksQuery.error)}
          </p>
        ) : viewMode === "calendar" ? (
          <TaskCalendar tasks={tasks} onSelect={setSelectedTask} />
        ) : viewMode === "kanban" ? (
          <KanbanBoard
            tasks={tasks}
            canDelete={canDelete}
            onStatusChange={changeStatus}
            onDelete={removeTask}
            onOpenComments={setSelectedTask}
          />
        ) : tasks.length === 0 ? (
          <p className={`${CARD} text-center text-sm text-slate-500`}>Koi task nahi mila.</p>
        ) : (
          <>
            <div className="space-y-3 md:hidden">
              {tasks.map((task) => (
                <div key={task.id} className={`${CARD} space-y-2 text-xs text-slate-600`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge text={task.taskType} style={TYPE_STYLES[task.taskType]} />
                    <Badge text={task.priority} style={PRIORITY_STYLES[task.priority]} />
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{task.title}</p>
                  {task.description && <p>{task.description}</p>}
                  <p>Assignee: {task.assigneeName ?? "Unassigned"}</p>
                  <p>Due: <DueDate task={task} /></p>
                  <div className="flex items-center justify-between gap-2">
                    {statusSelect(task)}
                    {actions(task)}
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    {["Title", "Type", "Priority", "Assignee", "Due Date", "Status", "Actions"].map((h) => (
                      <th key={h} className="px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tasks.map((task) => (
                    <tr key={task.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{task.title}</p>
                        {task.projectName && (
                          <p className="text-xs text-slate-400">
                            {task.projectEmoji} {task.projectName}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge text={task.taskType} style={TYPE_STYLES[task.taskType]} />
                      </td>
                      <td className="px-4 py-3">
                        <Badge text={task.priority} style={PRIORITY_STYLES[task.priority]} />
                      </td>
                      <td className="px-4 py-3">{task.assigneeName ?? "Unassigned"}</td>
                      <td className="px-4 py-3"><DueDate task={task} /></td>
                      <td className="px-4 py-3">{statusSelect(task)}</td>
                      <td className="px-4 py-3">{actions(task)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className={`${CARD} flex items-center justify-between gap-3 text-sm`}>
                <span className="text-xs text-slate-500">
                  Page {pagination.page} of {pagination.totalPages} (Total: {pagination.total})
                </span>
                <div className="flex gap-2">
                  <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage(page + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <TaskCommentsDrawer
        workspaceId={workspaceId}
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
      />
    </WorkspaceLayout>
  );
}