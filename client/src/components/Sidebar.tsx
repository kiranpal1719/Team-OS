import { useState } from "react";
import { Link, NavLink, useNavigate, useParams } from "react-router-dom";
import { useLogout, useMe } from "../hooks/useAuth";
import { useProjects } from "../hooks/useProjects";
import { useWorkspaces } from "../hooks/useWorkspaces";

type SidebarProps = {
  workspaceName?: string;
  workspaceRole?: string;
};

const DOT_COLORS = [
  "bg-violet-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-sky-500",
  "bg-rose-500",
];

export default function Sidebar({ workspaceName, workspaceRole }: SidebarProps) {
  const { workspaceId = "" } = useParams();
  const navigate = useNavigate();
  const { data: user } = useMe();
  const logout = useLogout();
  const { data: workspaces } = useWorkspaces();
  const projectsQuery = useProjects(workspaceId);

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const currentWs = workspaces?.find((w) => w.id === workspaceId);
  const activeName = workspaceName || currentWs?.name || "Select Workspace";
  const activeInitial = activeName.trim().charAt(0).toUpperCase() || "W";

  const userName = user?.name || "User";
  const userEmail = user?.email || "";
  const userInitials =
    userName
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  const navItems = workspaceId
    ? [
        {
          label: "Dashboard",
          to: `/w/${workspaceId}`,
          end: true,
          icon: (
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 shrink-0" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
          ),
        },
        {
          label: "Tasks",
          to: `/w/${workspaceId}/tasks`,
          end: false,
          icon: (
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 shrink-0" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <line x1="8" y1="9" x2="16" y2="9" />
              <line x1="8" y1="13" x2="16" y2="13" />
              <line x1="8" y1="17" x2="13" y2="17" />
            </svg>
          ),
        },
        {
          label: "Projects",
          to: `/w/${workspaceId}/projects`,
          end: false,
          icon: (
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 shrink-0" stroke="currentColor" strokeWidth="2">
              <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
            </svg>
          ),
        },
        {
          label: "Members",
          to: `/w/${workspaceId}/members`,
          end: false,
          icon: (
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 shrink-0" stroke="currentColor" strokeWidth="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          ),
        },
      ]
    : [];

  const sidebarBody = (
    <div className="flex h-full min-h-0 flex-col justify-between overflow-y-auto border-r border-slate-200/85 bg-white/95 px-3.5 py-4 text-slate-700">
      <div className="space-y-5">
        {/* Top Brand */}
        <div className="flex items-center justify-between px-1.5">
          <Link
            to="/workspaces"
            onClick={() => setDrawerOpen(false)}
            className="flex items-center gap-2.5 text-base font-bold tracking-tight text-slate-900"
          >
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-600 text-xs font-extrabold text-white shadow-xs">
              S
            </span>
            <span>SprintNest</span>
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          >
            ✕
          </button>
        </div>

        {/* Workspace Switcher Dropdown */}
        <div>
          <div className="mb-1.5 flex items-center justify-between px-1.5">
            <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Workspaces
            </span>
            <Link
              to="/workspaces"
              onClick={() => setDrawerOpen(false)}
              title="All workspaces / Create"
              className="rounded-md px-1.5 py-0.5 text-xs font-semibold text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
            >
              +
            </Link>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setSwitcherOpen((prev) => !prev)}
              className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-slate-50/70 px-2.5 py-2 text-left transition hover:border-indigo-300 hover:bg-white"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                  {activeInitial}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900">{activeName}</p>
                  <p className="truncate text-[11px] text-slate-400">
                    {workspaceRole || currentWs?.role || "Workspace"}
                  </p>
                </div>
              </div>
              <span className="text-xs text-slate-400">{switcherOpen ? "▴" : "▾"}</span>
            </button>

            {switcherOpen && (
              <div className="mt-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                <p className="px-2.5 py-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  Switch Workspace
                </p>
                <div className="max-h-40 space-y-0.5 overflow-y-auto">
                  {workspaces?.map((ws) => {
                    const isCurrent = ws.id === workspaceId;
                    return (
                      <button
                        key={ws.id}
                        type="button"
                        onClick={() => {
                          setSwitcherOpen(false);
                          setDrawerOpen(false);
                          navigate(`/w/${ws.id}`);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                          isCurrent
                            ? "bg-indigo-50 font-semibold text-indigo-700"
                            : "text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="grid h-5 w-5 shrink-0 place-items-center rounded bg-slate-200 text-[10px] font-bold text-slate-700">
                            {ws.name.charAt(0).toUpperCase()}
                          </span>
                          <span className="truncate">{ws.name}</span>
                        </span>
                        {isCurrent && <span className="text-indigo-600">✓</span>}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-1 border-t border-slate-100 pt-1">
                  <Link
                    to="/workspaces"
                    onClick={() => {
                      setSwitcherOpen(false);
                      setDrawerOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-600 transition hover:bg-indigo-50"
                  >
                    <span>+</span>
                    <span>Manage / Add workspace</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Navigation */}
        {navItems.length > 0 && (
          <nav aria-label="Workspace navigation" className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition sm:text-sm ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-xs shadow-indigo-600/20"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        )}

        {/* Projects Section */}
        {workspaceId && (
          <div className="space-y-1.5 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between px-1.5">
              <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Projects
              </span>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate(`/w/${workspaceId}/projects`);
                }}
                title="New project"
                className="rounded-md px-1.5 py-0.5 text-xs font-bold text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
              >
                +
              </button>
            </div>

            <div className="max-h-40 space-y-0.5 overflow-y-auto">
              {projectsQuery.data?.map((project, idx) => (
                <Link
                  key={project.id}
                  to={`/w/${workspaceId}/tasks`}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      DOT_COLORS[idx % DOT_COLORS.length]
                    }`}
                  />
                  <span className="truncate">{project.name}</span>
                </Link>
              ))}
              {projectsQuery.data && projectsQuery.data.length === 0 && (
                <p className="px-2.5 py-1 text-xs text-slate-400">No projects</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Profile & Logout */}
      <div className="mt-6 border-t border-slate-100 pt-3.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
              {userInitials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900">{userName}</p>
              <p className="truncate text-[11px] text-slate-400">{userEmail}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              logout.mutate();
            }}
            disabled={logout.isPending}
            title="Logout"
            className="shrink-0 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-60"
          >
            {logout.isPending ? "..." : "Exit"}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header (< lg) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200/85 bg-white/95 px-4 backdrop-blur-md lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            to="/workspaces"
            className="flex shrink-0 items-center gap-2 text-sm font-bold text-slate-900"
          >
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-600 text-xs font-extrabold text-white">
              S
            </span>
            <span>SprintNest</span>
          </Link>
          <span className="truncate border-l border-slate-200 pl-2.5 text-xs font-medium text-slate-500">
            {activeName}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </header>

      {/* Mobile Slide-In Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 h-dvh w-72 max-w-[82vw] bg-white shadow-2xl">
            {sidebarBody}
          </aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar (>= lg) */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-dvh">{sidebarBody}</div>
      </aside>
    </>
  );
}