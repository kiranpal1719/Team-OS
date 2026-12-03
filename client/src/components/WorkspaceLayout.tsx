import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMarkNotificationRead, useNotifications } from "../hooks/useNotifications";
import { useWorkspaceRealtime } from "../hooks/useRealtime";
import { useWorkspace } from "../hooks/useWorkspaces";
import { getErrorMessage } from "../lib/api";
import Sidebar from "./Sidebar";

type Props = {
  children: ReactNode;
};

type CommentAlert = {
  id: string;
  taskTitle: string;
  body: string;
  createdAt: string;
  read: boolean;
};

export default function WorkspaceLayout({ children }: Props) {
  const { workspaceId = "" } = useParams();
  const navigate = useNavigate();
  const workspace = useWorkspace(workspaceId);
  const [copied, setCopied] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [commentAlerts, setCommentAlerts] = useState<CommentAlert[]>([]);
  const [popupToast, setPopupToast] = useState<string | null>(null);

  useWorkspaceRealtime(workspaceId);

  const notificationsQuery = useNotifications();
  const markRead = useMarkNotificationRead();

  useEffect(() => {
    const handleCommentAdded = (e: Event) => {
      const customEvent = e as CustomEvent<Omit<CommentAlert, "read">>;
      if (!customEvent.detail) return;
      const alertItem: CommentAlert = { ...customEvent.detail, read: false };
      setCommentAlerts((prev) => [alertItem, ...prev]);
      setPopupToast(`"${alertItem.taskTitle}" par comment: ${alertItem.body}`);
      setTimeout(() => {
        setPopupToast((curr) =>
          curr === `"${alertItem.taskTitle}" par comment: ${alertItem.body}` ? null : curr
        );
      }, 5000);
    };

    window.addEventListener("sprintnest:comment-added", handleCommentAdded);
    return () => {
      window.removeEventListener("sprintnest:comment-added", handleCommentAdded);
    };
  }, []);

  const notifications = notificationsQuery.data ?? [];
  const unreadCount =
    notifications.filter((n) => !n.read).length +
    commentAlerts.filter((a) => !a.read).length;

  if (workspace.isLoading) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-900 lg:flex">
        <Sidebar />
        <div className="grid flex-1 place-items-center px-4 py-16 text-sm text-slate-500">
          Loading workspace...
        </div>
      </div>
    );
  }

  if (workspace.isError) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-900 lg:flex">
        <Sidebar />
        <div className="flex-1 px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-6 text-center shadow-xs">
            <p className="text-sm font-medium text-red-600">{getErrorMessage(workspace.error)}</p>
            <Link
              to="/workspaces"
              className="mt-4 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Workspaces par wapas jao
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const ws = workspace.data!;
  const canCreateProject = ws.role === "OWNER" || ws.role === "ADMIN";

  const handleCopyInvite = async () => {
    if (!ws.inviteCode) return;
    try {
      await navigator.clipboard.writeText(ws.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-100 text-slate-900 lg:flex">
      <Sidebar workspaceName={ws.name} workspaceRole={ws.role} />

      <div className="min-w-0 flex-1 pb-12">
        {/* Top Header Strip */}
        <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-500">
              <Link to="/workspaces" className="shrink-0 hover:text-indigo-600">
                Workspaces
              </Link>
              <span>/</span>
              <span className="truncate font-semibold text-slate-800">{ws.name}</span>
              <span className="ml-1 shrink-0 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                {ws.role}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {ws.inviteCode && (
                <div className="hidden items-center gap-1.5 text-xs text-slate-500 sm:flex">
                  <span>Invite:</span>
                  <code className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono font-semibold text-slate-700">
                    {ws.inviteCode}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyInvite}
                    className="rounded-md px-2 py-0.5 font-medium text-indigo-600 hover:bg-indigo-50"
                  >
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              )}

              {/* Notifications Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  aria-label="Notifications"
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="fixed inset-x-4 top-16 z-40 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl sm:absolute sm:inset-x-auto sm:top-11 sm:right-0 sm:w-80">
                    <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-xs font-bold text-slate-900">Notifications</span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-slate-400 hover:text-slate-700"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="max-h-64 space-y-1.5 overflow-y-auto">
                      {notifications.length === 0 && commentAlerts.length === 0 && (
                        <p className="py-6 text-center text-xs text-slate-400">
                          Koi nayi notification nahi hai.
                        </p>
                      )}

                      {commentAlerts.map((alert) => (
                        <button
                          key={alert.id}
                          type="button"
                          onClick={() => {
                            setCommentAlerts((prev) =>
                              prev.map((item) =>
                                item.id === alert.id ? { ...item, read: true } : item
                              )
                            );
                          }}
                          className={`flex w-full items-start justify-between gap-2 rounded-xl p-2.5 text-left text-xs transition ${
                            alert.read
                              ? "bg-white text-slate-500 hover:bg-slate-50"
                              : "bg-indigo-50/70 font-medium text-slate-800 hover:bg-indigo-50"
                          }`}
                        >
                          <span className="leading-snug">
                            <strong>{alert.taskTitle}</strong> par comment: “{alert.body}”
                          </span>
                          {!alert.read && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                          )}
                        </button>
                      ))}

                      {notifications.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (!item.read) markRead.mutate(item.id);
                          }}
                          className={`flex w-full items-start justify-between gap-2 rounded-xl p-2.5 text-left text-xs transition ${
                            item.read
                              ? "bg-white text-slate-500 hover:bg-slate-50"
                              : "bg-indigo-50/70 font-medium text-slate-800 hover:bg-indigo-50"
                          }`}
                        >
                          <span className="leading-snug">{item.message}</span>
                          {!item.read && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
          {/* Page Title + Action Row */}
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Workspace Overview
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                {ws.description || "Here's an overview of your workspace activity."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {ws.inviteCode && (
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 sm:hidden"
                >
                  <span>{copied ? "✓ Copied" : `Code: ${ws.inviteCode}`}</span>
                </button>
              )}

              {canCreateProject && (
                <button
                  type="button"
                  onClick={() => navigate(`/w/${workspaceId}/projects`)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-600 sm:text-sm"
                >
                  <span>+</span>
                  <span>New Project</span>
                </button>
              )}
            </div>
          </div>

          <main className="mt-6">{children}</main>
        </div>
      </div>

      {/* Pop-up Toast Notification */}
      {popupToast && (
        <div className="fixed right-5 bottom-5 z-50 flex max-w-sm items-start gap-3 rounded-2xl border border-indigo-200 bg-white p-4 shadow-2xl">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm text-indigo-600">
            🔔
          </div>
          <div className="flex-1 text-xs">
            <p className="font-bold text-slate-900">Naya Comment</p>
            <p className="mt-1 leading-relaxed text-slate-600">{popupToast}</p>
          </div>
          <button
            type="button"
            onClick={() => setPopupToast(null)}
            className="text-slate-400 hover:text-slate-700"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}