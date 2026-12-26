import { useState } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import { useLogout, useMe } from "../hooks/useAuth";
import Button from "./ui/Button";

type NavbarProps = {
  workspaceName?: string;
};

export default function Navbar({ workspaceName }: NavbarProps) {
  const { workspaceId } = useParams();
  const { data: user } = useMe();
  const logout = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);

  const workspaceLinks = workspaceId
    ? [
        { label: "Overview", to: `/w/${workspaceId}`, end: true },
        { label: "Projects", to: `/w/${workspaceId}/projects`, end: false },
        { label: "Tasks", to: `/w/${workspaceId}/tasks`, end: false },
        { label: "Members", to: `/w/${workspaceId}/members`, end: false },
      ]
    : [];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/85 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-3.5 sm:px-6 lg:px-8">
        {/* Left: Brand + Optional Workspace Indicator */}
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/workspaces"
            className="flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight text-indigo-600 sm:text-xl"
          >
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-600 text-xs font-extrabold text-white shadow-xs">
              S
            </span>
            <span>SprintNest</span>
          </Link>

          {workspaceName && (
            <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex">
              <span className="max-w-[180px] truncate text-sm font-semibold text-slate-700">
                {workspaceName}
              </span>
            </div>
          )}
        </div>

        {/* Center: Workspace Links (Desktop) */}
        {workspaceLinks.length > 0 && (
          <nav
            aria-label="Primary workspace navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {workspaceLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}

        {/* Right: User + Logout (Desktop) & Hamburger (Mobile) */}
        <div className="flex items-center gap-2.5">
          {user?.name && (
            <span className="hidden max-w-[140px] truncate rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 lg:inline-block">
              {user.name}
            </span>
          )}

          <div className="hidden md:block">
            <Button
              variant="outline"
              loading={logout.isPending}
              onClick={() => logout.mutate()}
            >
              Logout
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 md:hidden"
          >
            {menuOpen ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="border-t border-slate-200/80 bg-white px-4 py-4 md:hidden">
          {user?.name && (
            <p className="mb-3 text-xs font-medium text-slate-500">
              Signed in as <span className="font-semibold text-slate-800">{user.name}</span>
            </p>
          )}

          {workspaceLinks.length > 0 && (
            <div className="mb-3 flex flex-col gap-1">
              {workspaceLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                      isActive
                        ? "bg-indigo-600 text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <Link
              to="/workspaces"
              onClick={() => setMenuOpen(false)}
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              ← Saare workspaces
            </Link>
            <Button
              variant="outline"
              loading={logout.isPending}
              onClick={() => {
                setMenuOpen(false);
                logout.mutate();
              }}
            >
              Logout
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}