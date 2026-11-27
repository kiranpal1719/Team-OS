import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import WorkspaceLayout from "../components/WorkspaceLayout";
import { useMembers } from "../hooks/useMembers";
import { useProjects } from "../hooks/useProjects";
import { useTasks } from "../hooks/useTasks";
import { useWorkspaceStats } from "../hooks/useWorkspaces";
import { getErrorMessage } from "../lib/api";

type ActivityTab = "projects" | "tasks" | "members";

function StatCard({
  label,
  value,
  badgeClass,
}: {
  label: string;
  value: number;
  badgeClass: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition hover:border-slate-300 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-600 sm:text-sm">{label}</p>
        <span className={`h-2.5 w-2.5 rounded-full ${badgeClass}`} />
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
        {value}
      </p>
    </div>
  );
}

export default function WorkspaceHome() {
  const { workspaceId = "" } = useParams();
  const [activeTab, setActiveTab] = useState<ActivityTab>("projects");

  const stats = useWorkspaceStats(workspaceId);
  const projects = useProjects(workspaceId);
  const tasks = useTasks(workspaceId, { page: 1, limit: 6 });
  const members = useMembers(workspaceId);

  return (
    <WorkspaceLayout>
      <div className="space-y-6">
        {stats.isLoading && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
              />
            ))}
          </div>
        )}

        {stats.isError && (
          <div className="rounded-2xl border border-red-200 bg-red-50/70 p-4 text-sm text-red-700">
            {getErrorMessage(stats.error)}
          </div>
        )}

        {stats.data && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total Task" value={stats.data.total} badgeClass="bg-indigo-500" />
            <StatCard label="Overdue Task" value={stats.data.overdue} badgeClass="bg-rose-500" />
            <StatCard
              label="Completed Task"
              value={stats.data.completed}
              badgeClass="bg-emerald-500"
            />
            <StatCard label="Projects" value={stats.data.projects} badgeClass="bg-amber-500" />
          </div>
        )}

        <div className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3 sm:px-5">
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setActiveTab("projects")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "projects"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Recent Projects
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("tasks")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "tasks"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Recent Tasks
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("members")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "members"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Recent Members
              </button>
            </div>

            <Link
              to={
                activeTab === "projects"
                  ? `/w/${workspaceId}/projects`
                  : activeTab === "tasks"
                  ? `/w/${workspaceId}/tasks`
                  : `/w/${workspaceId}/members`
              }
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View all →
            </Link>
          </div>

          {activeTab === "projects" && (
            <div className="divide-y divide-slate-100">
              {projects.data?.slice(0, 6).map((p, idx) => {
                const initials = p.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-4 px-4 py-3.5 transition hover:bg-slate-50/70 sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-600">
                        {initials || `P${idx + 1}`}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{p.name}</p>
                        <p className="truncate text-xs text-slate-500">
                          {p.description || "Workspace project"}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      Active
                    </span>
                  </div>
                );
              })}
              {projects.data && projects.data.length === 0 && (
                <p className="px-5 py-8 text-center text-sm text-slate-500">
                  Koi project nahi mila.
                </p>
              )}
            </div>
          )}

          {activeTab === "tasks" && (
            <div className="divide-y divide-slate-100">
              {tasks.data?.tasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-4 px-4 py-3.5 transition hover:bg-slate-50/70 sm:px-5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{t.title}</p>
                    <p className="text-xs text-slate-500">Priority: {t.priority}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    {t.status}
                  </span>
                </div>
              ))}
              {tasks.data && tasks.data.tasks.length === 0 && (
                <p className="px-5 py-8 text-center text-sm text-slate-500">
                  Koi task nahi mila.
                </p>
              )}
            </div>
          )}

          {activeTab === "members" && (
            <div className="divide-y divide-slate-100">
              {(
                members.data as
                  | Array<{ id?: string; _id?: string; name?: string; email?: string; role: string }>
                  | undefined
              )?.map((m, idx) => (
                <div
                  key={m.id || m._id || idx}
                  className="flex items-center justify-between gap-4 px-4 py-3.5 transition hover:bg-slate-50/70 sm:px-5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {m.name || "Member"}
                    </p>
                    {m.email && <p className="truncate text-xs text-slate-500">{m.email}</p>}
                  </div>
                  <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                    {m.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </WorkspaceLayout>
  );
}