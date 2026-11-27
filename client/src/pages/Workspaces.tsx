import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import {
  useCreateWorkspace,
  useJoinWorkspace,
  useWorkspaces,
} from "../hooks/useWorkspaces";
import { getErrorMessage } from "../lib/api";

export default function Workspaces() {
  const navigate = useNavigate();
  const { data: workspaces, isLoading, isError, error } = useWorkspaces();
  const createWorkspace = useCreateWorkspace();
  const joinWorkspace = useJoinWorkspace();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [inviteCode, setInviteCode] = useState("");

  const onCreate = (e: FormEvent) => {
    e.preventDefault();
    createWorkspace.mutate(
      { name, description: description.trim() || undefined },
      {
        onSuccess: (ws) => {
          setName("");
          setDescription("");
          navigate(`/w/${ws.id}`);
        },
      }
    );
  };

  const onJoin = (e: FormEvent) => {
    e.preventDefault();
    joinWorkspace.mutate(
      { inviteCode: inviteCode.trim() },
      {
        onSuccess: (id) => {
          setInviteCode("");
          navigate(`/w/${id}`);
        },
      }
    );
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-br from-slate-100 via-indigo-50/40 to-slate-100 text-slate-900 lg:flex">
      <Sidebar />

      <div className="min-w-0 flex-1 pb-16 lg:pb-8">
        <div className="hidden border-b border-slate-200/80 bg-white/80 px-6 py-3 backdrop-blur-xs lg:flex lg:items-center lg:justify-between">
          <span className="text-xs font-semibold text-slate-700">All Workspaces</span>
        </div>

        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
          <section>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Tumhare workspaces
                </h1>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Kisi workspace me enter karo ya naya create / join karo.
                </p>
              </div>

             
            </div>

            {isLoading && (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                  />
                ))}
              </div>
            )}

            {isError && (
              <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {getErrorMessage(error)}
              </p>
            )}

            {workspaces && workspaces.length === 0 && (
              <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white/90 p-8 text-center text-sm text-slate-500">
                Abhi koi workspace nahi hai. Neeche naya banao ya invite code se join karo.
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {workspaces?.map((ws) => (
                <Link
                  key={ws.id}
                  to={`/w/${ws.id}`}
                  className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                        {ws.name.trim().charAt(0).toUpperCase() || "W"}
                      </span>
                      <h2 className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-600 sm:text-base">
                        {ws.name}
                      </h2>
                    </div>

                    <span className="shrink-0 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                      {ws.role}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                    {ws.description || "Open workspace overview →"}
                  </p>
                </Link>
              ))}
            </div>
          </section>

          <section className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 md:grid-cols-2">
            <form
              onSubmit={onCreate}
              className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:p-6"
            >
              <div>
                <h2 className="text-base font-semibold text-slate-900">Naya workspace banao</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Apni team ke liye ek naya workspace start karo.
                </p>
              </div>

              <Input
                label="Workspace ka naam"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Engineering Team"
                required
              />

              <Input
                label="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description..."
              />

              {createWorkspace.isError && (
                <p className="text-xs font-medium text-red-600">
                  {getErrorMessage(createWorkspace.error)}
                </p>
              )}

              <Button type="submit" loading={createWorkspace.isPending} className="w-full sm:w-auto">
                Create Workspace
              </Button>
            </form>

            <form
              onSubmit={onJoin}
              className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:p-6"
            >
              <div>
                <h2 className="text-base font-semibold text-slate-900">Invite code se join karo</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Existing workspace ka invite code yahan paste karo.
                </p>
              </div>

              <Input
                label="Invite code"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="e.g. aac7857d"
                required
              />

              {joinWorkspace.isError && (
                <p className="text-xs font-medium text-red-600">
                  {getErrorMessage(joinWorkspace.error)}
                </p>
              )}

              <Button
                type="submit"
                variant="outline"
                loading={joinWorkspace.isPending}
                className="w-full sm:w-auto"
              >
                Join Workspace
              </Button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}