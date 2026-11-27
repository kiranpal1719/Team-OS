import { useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import WorkspaceLayout from "../components/WorkspaceLayout";
import { useCreateProject, useProjects } from "../hooks/useProjects";
import { useWorkspace } from "../hooks/useWorkspaces";
import { getErrorMessage } from "../lib/api";

export default function Projects() {
  const { workspaceId = "" } = useParams();
  const workspace = useWorkspace(workspaceId);
  const projects = useProjects(workspaceId);
  const createProject = useCreateProject(workspaceId);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const canCreate = workspace.data?.role === "OWNER" || workspace.data?.role === "ADMIN";

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    createProject.mutate(
      { name, description: description || undefined },
      {
        onSuccess: () => {
          setName("");
          setDescription("");
        },
      }
    );
  };

  return (
    <WorkspaceLayout>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">Projects</h2>
            {projects.data && (
              <span className="rounded-full bg-slate-200/70 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {projects.data.length}
              </span>
            )}
          </div>

          {projects.isLoading && <p className="text-sm text-slate-500">Loading projects...</p>}
          {projects.isError && (
            <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {getErrorMessage(projects.error)}
            </p>
          )}
          {projects.data && projects.data.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              Is workspace me abhi koi project nahi hai.
            </div>
          )}

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
            {projects.data?.map((project) => (
              <div
                key={project.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-sm sm:p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="truncate text-base font-semibold text-slate-900">
                    {project.name}
                  </h3>
                  <span className="shrink-0 rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                    Active
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                  {project.description || "No description provided."}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4">
          {canCreate ? (
            <form
              onSubmit={onSubmit}
              className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5"
            >
              <div>
                <h3 className="text-base font-semibold text-slate-900">Naya project banao</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Team ke tasks organize karne ke liye project add karo.
                </p>
              </div>
              <Input
                label="Project naam"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Mobile App"
                required
              />
              <Input
                label="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short note..."
              />
              {createProject.isError && (
                <p className="text-xs font-medium text-red-600">
                  {getErrorMessage(createProject.error)}
                </p>
              )}
              <Button type="submit" loading={createProject.isPending} className="w-full">
                Create Project
              </Button>
            </form>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-xs sm:p-5">
              Sirf <span className="font-semibold text-slate-800">OWNER</span> ya{" "}
              <span className="font-semibold text-slate-800">ADMIN</span> naya project bana sakte hain.
            </div>
          )}
        </div>
      </div>
    </WorkspaceLayout>
  );
}