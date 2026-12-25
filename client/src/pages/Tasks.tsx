import { useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";

import KanbanBoard from "../components/KanbanBoard";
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

import type {
  Task,
  TaskPriority,
  TaskStatus,
  TaskType,
} from "../types";

const TASK_STATUSES: {
  value: TaskStatus;
  label: string;
}[] = [
  { value: "BACKLOG", label: "Backlog" },
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "DONE", label: "Done" },
];

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  HIGH: "bg-rose-50 text-rose-700 ring-rose-200",
  MEDIUM: "bg-amber-50 text-amber-700 ring-amber-200",
  LOW: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

const STATUS_STYLES: Record<TaskStatus, string> = {
  BACKLOG: "border-slate-300 bg-slate-50 text-slate-700",
  TODO: "border-sky-300 bg-sky-50 text-sky-700",
  IN_PROGRESS: "border-indigo-300 bg-indigo-50 text-indigo-700",
  IN_REVIEW: "border-amber-300 bg-amber-50 text-amber-700",
  DONE: "border-emerald-300 bg-emerald-50 text-emerald-700",
};

const TASK_TYPE_STYLES: Record<TaskType, string> = {
  TASK: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  BUG: "bg-rose-50 text-rose-700 ring-rose-200",
  STORY: "bg-emerald-50 text-emerald-700 ring-emerald-200",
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

export default function Tasks() {
  const { workspaceId = "" } = useParams();

  const workspace = useWorkspace(workspaceId);
  const projects = useProjects(workspaceId);
  const members = useWorkspaceMembers(workspaceId);

  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "">("");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "">("");
  const [projectFilter, setProjectFilter] = useState("");
  const [search, setSearch] = useState("");

  const tasksQuery = useTasks(workspaceId, {
    page,
    limit: viewMode === "kanban" ? 50 : 8,
    status: statusFilter,
    priority: priorityFilter,
    projectId: projectFilter,
    search,
  });

  const createTask = useCreateTask(workspaceId);
  const updateStatus = useUpdateTaskStatus(workspaceId);
  const deleteTask = useDeleteTask(workspaceId);

  const [title, setTitle] = useState("");
  const [projectId, setProjectId] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("MEDIUM");
  const [taskType, setTaskType] = useState<TaskType>("TASK");
  const [assignee, setAssignee] = useState("");
  const [dueDate, setDueDate] = useState("");

  const canDelete =
    workspace.data?.role === "OWNER" ||
    workspace.data?.role === "ADMIN";

  const effectiveProjectId =
    projectId || projects.data?.[0]?.id || "";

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

  const handleStatusChange = (
    taskId: string,
    status: TaskStatus
  ) => {
    updateStatus.mutate({ taskId, status });
  };

  const handleDeleteTask = (taskId: string) => {
    deleteTask.mutate(taskId, {
      onSuccess: () => {
        if (selectedTask?.id === taskId) {
          setSelectedTask(null);
        }
      },
    });
  };

  return (
    <WorkspaceLayout>
      <div className="space-y-4 sm:space-y-5">
        {/* Create Task Form */}
        <form
          onSubmit={onCreate}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-12 lg:items-end"
        >
          <div className="sm:col-span-2 lg:col-span-3">
            <Input
              label="Naya task"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title likho..."
              required
            />
          </div>

          <label className="block text-sm font-medium text-slate-700 lg:col-span-2">
            Project
            <select
              value={effectiveProjectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              required
            >
              <option value="">Select project</option>
              {projects.data?.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700 lg:col-span-2">
            Priority
            <select
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as TaskPriority)
              }
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700 lg:col-span-2">
            Task Type
            <select
              value={taskType}
              onChange={(e) =>
                setTaskType(e.target.value as TaskType)
              }
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            >
              <option value="TASK">Task</option>
              <option value="BUG">Bug</option>
              <option value="STORY">Story</option>
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700 lg:col-span-3">
            Assignee
            <select
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            >
              <option value="">Unassigned</option>
              {members.data?.map((member) => (
                <option key={member.userId} value={member.userId}>
                  {member.name} ({member.role})
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700 lg:col-span-3">
            Due Date
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
          </label>

          <div className="sm:col-span-2 lg:col-span-3">
            <Button
              type="submit"
              loading={createTask.isPending}
              disabled={!effectiveProjectId || !title.trim()}
              className="w-full"
            >
              Add Task
            </Button>
          </div>
        </form>

        {createTask.isError && (
          <p className="text-sm text-red-600">
            {getErrorMessage(createTask.error)}
          </p>
        )}

        {members.isError && (
          <p className="text-sm text-amber-700">
            Team members load nahi ho paaye. Assignee select karne ke liye
            members API check karein.
          </p>
        )}

        {/* Filters and View Switcher */}
        <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              Filters & View
            </span>

            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setViewMode("table");
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  viewMode === "table"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                List / Table
              </button>

              <button
                type="button"
                onClick={() => {
                  setViewMode("kanban");
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  viewMode === "kanban"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Kanban Board
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label="Search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Task search..."
            />

            <label className="block text-sm font-medium text-slate-700">
              Status
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as TaskStatus | "");
                  setPage(1);
                }}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              >
                <option value="">All statuses</option>
                {TASK_STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Priority
              <select
                value={priorityFilter}
                onChange={(e) => {
                  setPriorityFilter(e.target.value as TaskPriority | "");
                  setPage(1);
                }}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              >
                <option value="">All priorities</option>
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Project
              <select
                value={projectFilter}
                onChange={(e) => {
                  setProjectFilter(e.target.value);
                  setPage(1);
                }}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              >
                <option value="">All projects</option>
                {projects.data?.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Kanban View */}
        {viewMode === "kanban" ? (
          tasksQuery.isLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Loading board...
            </div>
          ) : tasksQuery.isError ? (
            <div className="rounded-2xl border border-red-200 bg-white p-8 text-center text-sm text-red-600">
              {getErrorMessage(tasksQuery.error)}
            </div>
          ) : (
            <KanbanBoard
              tasks={tasks}
              canDelete={canDelete}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteTask}
              onOpenComments={(task) => setSelectedTask(task)}
            />
          )
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="space-y-3 md:hidden">
              {tasksQuery.isLoading && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                  Loading tasks...
                </div>
              )}

              {tasksQuery.isError && (
                <div className="rounded-2xl border border-red-200 bg-white p-6 text-center text-sm text-red-600">
                  {getErrorMessage(tasksQuery.error)}
                </div>
              )}

              {tasksQuery.data && tasks.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                  Koi task nahi mila.
                </div>
              )}

              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${TASK_TYPE_STYLES[task.taskType]}`}
                      >
                        {task.taskType}
                      </span>

                      <p className="text-sm font-semibold text-slate-900">
                        {task.title}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${PRIORITY_STYLES[task.priority]}`}
                    >
                      {task.priority}
                    </span>
                  </div>

                  {task.description && (
                    <p className="text-xs text-slate-500">
                      {task.description}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
                    <p>
                      <span className="font-semibold text-slate-700">
                        Assignee:
                      </span>{" "}
                      {task.assigneeName ?? "Unassigned"}
                    </p>

                    <p
                      className={
                        isOverdue(task.dueDate, task.status)
                          ? "font-semibold text-rose-600"
                          : ""
                      }
                    >
                      <span className="font-semibold text-slate-700">
                        Due:
                      </span>{" "}
                      {formatDate(task.dueDate)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <select
                      value={task.status}
                      onChange={(e) =>
                        handleStatusChange(
                          task.id,
                          e.target.value as TaskStatus
                        )
                      }
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold outline-none ${STATUS_STYLES[task.status]}`}
                    >
                      {TASK_STATUSES.map((status) => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedTask(task)}
                        className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
                      >
                        Comments
                      </button>

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(task.id)}
                          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs md:block">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50/90 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    <tr>
                      <th className="px-5 py-3.5">Title</th>
                      <th className="px-5 py-3.5">Type</th>
                      <th className="px-5 py-3.5">Priority</th>
                      <th className="px-5 py-3.5">Assignee</th>
                      <th className="px-5 py-3.5">Due Date</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {tasksQuery.isLoading && (
                      <tr>
                        <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                          Loading tasks...
                        </td>
                      </tr>
                    )}

                    {tasksQuery.isError && (
                      <tr>
                        <td colSpan={7} className="px-5 py-8 text-center text-red-600">
                          {getErrorMessage(tasksQuery.error)}
                        </td>
                      </tr>
                    )}

                    {tasksQuery.data && tasks.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                          Koi task nahi mila.
                        </td>
                      </tr>
                    )}

                    {tasks.map((task) => (
                      <tr
                        key={task.id}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-slate-900">
                            {task.title}
                          </p>
                          {task.projectName && (
                            <p className="mt-0.5 text-xs text-slate-400">
                              {task.projectEmoji} {task.projectName}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${TASK_TYPE_STYLES[task.taskType]}`}
                          >
                            {task.taskType}
                          </span>
                        </td>

                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${PRIORITY_STYLES[task.priority]}`}
                          >
                            {task.priority}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-sm text-slate-600">
                          {task.assigneeName ?? "Unassigned"}
                        </td>

                        <td
                          className={`px-5 py-3.5 text-sm ${
                            isOverdue(task.dueDate, task.status)
                              ? "font-semibold text-rose-600"
                              : "text-slate-600"
                          }`}
                        >
                          {formatDate(task.dueDate)}
                          {isOverdue(task.dueDate, task.status) && (
                            <span className="ml-1 text-[10px] uppercase">
                              Overdue
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-3.5">
                          <select
                            value={task.status}
                            onChange={(e) =>
                              handleStatusChange(
                                task.id,
                                e.target.value as TaskStatus
                              )
                            }
                            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold outline-none ${STATUS_STYLES[task.status]}`}
                          >
                            {TASK_STATUSES.map((status) => (
                              <option
                                key={status.value}
                                value={status.value}
                              >
                                {status.label}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedTask(task)}
                              className="rounded-lg px-2.5 py-1 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
                            >
                              Comments
                            </button>

                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => handleDeleteTask(task.id)}
                                className="rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm sm:flex-row">
                <span className="text-xs text-slate-500 tabular-nums sm:text-sm">
                  Page {pagination.page} of {pagination.totalPages} (Total:{" "}
                  {pagination.total})
                </span>

                <div className="flex w-full justify-end gap-2 sm:w-auto">
                  <Button
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                  >
                    Previous
                  </Button>

                  <Button
                    variant="outline"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((current) => current + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Task Comments Drawer */}
      <TaskCommentsDrawer
        workspaceId={workspaceId}
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
      />
    </WorkspaceLayout>
  );
}