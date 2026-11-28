import { useState } from "react";
import { Link } from "react-router-dom";
import { useMe } from "../hooks/useAuth";

// Apne asli profile links yaha daal do
const SOCIAL_LINKS = {
  instagram: "https://www.instagram.com/",
  twitter: "https://twitter.com/",
  linkedin: "https://www.linkedin.com/",
};

const FEATURES = [
  {
    image: "/project_ideas-removebg-preview.png",
    title: "Project Ideas",
    text: "Projects banao, tasks jodo aur har idea ko ek clear plan me badlo.",
  },
  {
    image: "/team_work-removebg-preview.png",
    title: "Team Work",
    text: "Invite code se team ko workspace me lao. Owner, Admin aur Member roles se sabko sahi access milta hai.",
  },
  {
    image: "/clear_analytics-removebg-preview.png",
    title: "Clear Analytics",
    text: "Total, completed aur overdue tasks dashboard par ek nazar me dikhte hain.",
  },
];

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "h-4 w-4",
  "aria-hidden": true,
};

function InstagramIcon() {
  return (
    <svg {...iconProps}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function TwitterIcon() {
  return (
    <svg {...iconProps}>
      <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg {...iconProps}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const socialLinkClass =
  "grid h-9 w-9 place-items-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-indigo-500 hover:text-white";

export default function Landing() {
  const { data: user } = useMe();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const primaryCtaTo = user ? "/workspaces" : "/register";
  const primaryCtaText = user ? "Open Workspaces" : "Get Started Free";

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900"
          >
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-600 text-xs font-extrabold text-white shadow-xs">
              S
            </span>
            <span>SprintNest</span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="transition hover:text-slate-950">
              Features
            </a>
            <a href="#preview" className="transition hover:text-slate-950">
              Workspace
            </a>
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            {user ? (
              <Link
                to="/workspaces"
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600 sm:text-sm"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 sm:text-sm"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-600 sm:text-sm"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 md:hidden"
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="space-y-3 border-t border-slate-100 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5"
              >
                Features
              </a>
              <a
                href="#preview"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5"
              >
                Workspace
              </a>
            </div>
            <div className="flex gap-2 border-t border-slate-100 pt-3">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2 text-center text-xs font-semibold text-slate-700"
              >
                Login
              </Link>
              <Link
                to={primaryCtaTo}
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 rounded-xl bg-indigo-600 py-2 text-center text-xs font-semibold text-white"
              >
                {primaryCtaText}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero: left me text, right me image (mobile par text upar, image neeche) */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-10 sm:px-6 sm:pt-16 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl font-bold tracking-tight text-blue-900 sm:text-5xl lg:text-6xl">
              From Ideas to Done, <br /> Together
            </h1>

            <p className="mt-4 text-lg font-bold text-slate-900 sm:text-2xl">
              One workspace. One Team.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                to={primaryCtaTo}
                className="w-full rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-600 sm:w-auto"
              >
                {primaryCtaText}
              </Link>
              <Link
                to="/login"
                className="w-full rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:w-auto"
              >
                {user ? "Switch Account" : "Sign In"}
              </Link>
            </div>
          </div>

          <div>
            <img
              src="/first_image-removebg-preview.png"
              alt="SprintNest Kanban Board Preview"
              className="mx-auto max-h-[380px] w-full object-contain sm:max-h-[430px]"
            />
          </div>
        </div>
      </section>

      <section
        id="preview"
        className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8"
      >
        <div className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-100/80 via-purple-50/70 to-amber-50/60 p-4 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-white/80 bg-white/95 p-4 shadow-sm backdrop-blur-xs sm:p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">
                  My Team
                </span>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                  OWNER
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Active Sprint Progress
              </p>
              <div className="mt-4 space-y-2.5">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                  <span className="font-medium text-slate-700">
                    Frontend UI
                  </span>
                  <span className="font-semibold text-emerald-600">DONE</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                  <span className="font-medium text-slate-700">
                    RBAC & Isolation
                  </span>
                  <span className="font-semibold text-indigo-600">
                    IN_PROGRESS
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white bg-white p-5 shadow-md sm:p-6 lg:col-span-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <div>
                  <p className="text-xs font-semibold text-indigo-600">
                    Workspace Overview
                  </p>
                  <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                    Everything in One Place
                  </h2>
                </div>
                <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white">
                  Live Stats
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                  <p className="text-[11px] font-medium text-slate-500">
                    Tasks
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900 tabular-nums">
                    12
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                  <p className="text-[11px] font-medium text-slate-500">
                    Completed
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-emerald-600 tabular-nums">
                    8
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                  <p className="text-[11px] font-medium text-slate-500">
                    Projects
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-indigo-600 tabular-nums">
                    3
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/80 bg-white/95 p-4 shadow-sm backdrop-blur-xs sm:p-5 lg:col-span-3">
              <p className="text-xs font-bold text-slate-900">Team Roles</p>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Owner</span>
                  <span className="rounded bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
                    Full Access
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Admin</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                    Manage
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Member</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                    Contribute
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="features"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-6xl">
            Built for Focused Teams
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-xs text-blue-900 sm:text-xl">
            Every essential workflow in one clean layout without the extra clutter.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="flex flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="rounded-xl bg-gradient-to-br from-indigo-50 via-white to-amber-50 p-4">
                <img
                  src={feature.image}
                  alt={feature.title}
                  className="mx-auto h-44 w-full object-contain"
                />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {feature.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="w-full overflow-hidden bg-slate-950 text-slate-300">
        {/* Top CTA Banner */}
        <div className="border-b border-slate-800/80 bg-gradient-to-b from-indigo-950/50 via-slate-950 to-slate-950 px-6 py-14 text-center sm:px-10 sm:py-16">
          <h2 className="mx-auto max-w-2xl text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
            Continue with <span className="text-indigo-400">SprintNest</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-slate-400 sm:text-sm">
            Organize workspaces, assign tasks, ans take every project from idea to completion with your team.
          </p>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="mx-auto mt-7 flex max-w-md flex-col gap-2.5 sm:flex-row"
          >
            <input
              type="email"
              placeholder="you@team.com"
              className="flex-1 rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <Link
              to={primaryCtaTo}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
            >
              {user ? "Open App" : "Get Started"}
            </Link>
          </form>
          <p className="mt-3 text-[11px] text-slate-500">
            Free workspace setup · Instant team invite codes
          </p>
        </div>

        {/* Middle Brand + Columns */}
        <div className="mx-auto max-w-6xl px-6 py-12 sm:px-10">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            {/* Brand Info */}
            <div className="md:col-span-4">
              <Link to="/" className="flex items-center gap-2.5 text-lg font-bold text-white">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-600 text-xs font-extrabold text-white">
                  S
                </span>
                <span>SprintNest</span>
              </Link>
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-400 sm:text-sm">
                A Multi-tenant workspace and task management platform built for focused teams.
              </p>
            </div>

            {/* Navigation Columns */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
              <div>
                <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                  Product
                </h3>
                <ul className="mt-4 space-y-2.5 text-xs text-slate-400 sm:text-sm">
                  <li>
                    <a href="#features" className="transition hover:text-white">
                      Features
                    </a>
                  </li>
                  <li>
                    <a href="#preview" className="transition hover:text-white">
                      Workspace Overview
                    </a>
                  </li>
                  <li>
                    <Link to="/workspaces" className="transition hover:text-white">
                      Workspaces
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                  Workflows
                </h3>
                <ul className="mt-4 space-y-2.5 text-xs text-slate-400 sm:text-sm">
                  <li>
                    <a href="#features" className="transition hover:text-white">
                      Kanban Boards
                    </a>
                  </li>
                  <li>
                    <a href="#features" className="transition hover:text-white">
                      Role-Based Access
                    </a>
                  </li>
                  <li>
                    <a href="#features" className="transition hover:text-white">
                      Sprint Analytics
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                  Account
                </h3>
                <ul className="mt-4 space-y-2.5 text-xs text-slate-400 sm:text-sm">
                  <li>
                    <Link to="/login" className="transition hover:text-white">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="transition hover:text-white">
                      Create Account
                    </Link>
                  </li>
                  <li>
                    <Link to="/workspaces" className="transition hover:text-white">
                      Join via Invite Code
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: copyright + social icons */}
        <div className="border-t border-slate-800/80 px-6 py-5 sm:px-10">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-xs text-slate-500 sm:flex-row">
            <p>© 2026 SprintNest. One workspace. One team.</p>
            <div className="flex items-center gap-2.5">
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Instagram"
                className={socialLinkClass}
              >
                <InstagramIcon />
              </a>
              <a
                href={SOCIAL_LINKS.twitter}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Twitter"
                className={socialLinkClass}
              >
                <TwitterIcon />
              </a>
              <a
                href={SOCIAL_LINKS.linkedin}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="LinkedIn"
                className={socialLinkClass}
              >
                <LinkedinIcon />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}