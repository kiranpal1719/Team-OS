import type { ReactNode } from "react";

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export default function AuthLayout({ title, subtitle, children }: Props) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-100/80 px-4 py-8 text-slate-900">
      <div className="relative w-full max-w-[400px] overflow-hidden rounded-3xl border border-slate-200/80 bg-white px-7 py-9 shadow-xl shadow-slate-200/60 sm:px-8">
        {/* Top-right soft purple glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-gradient-to-br from-violet-300/45 via-purple-200/35 to-transparent blur-2xl"
        />

        {/* Brand logo + name */}
        <div className="relative flex items-center justify-center gap-2.5">
          
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-600 text-xs font-extrabold text-white shadow-xs">
              S
            </span>
          <span className="text-xl font-bold tracking-tight text-indigo-500">SprintNest</span>
        </div>

        {/* Heading & subtitle */}
        <div className="relative mt-6 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[26px]">
            {title}
          </h1>
          <p className="mt-1.5 text-xs font-medium text-slate-400 sm:text-sm">{subtitle}</p>
        </div>

        {/* Form body */}
        <div className="relative mt-7">{children}</div>
      </div>
    </div>
  );
}