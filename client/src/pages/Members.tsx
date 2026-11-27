import { useParams } from "react-router-dom";
import WorkspaceLayout from "../components/WorkspaceLayout";
import { useMembers, useRemoveMember, useUpdateMemberRole } from "../hooks/useMembers";
import { useWorkspace } from "../hooks/useWorkspaces";
import { getErrorMessage } from "../lib/api";
import type { Role } from "../types";

type RawMember = {
  id?: string;
  _id?: string;
  userId?: string | { _id?: string; name?: string; email?: string };
  user?: { _id?: string; name?: string; email?: string };
  name?: string;
  email?: string;
  role: Role;
};

export default function Members() {
  const { workspaceId = "" } = useParams();
  const workspace = useWorkspace(workspaceId);
  const membersQuery = useMembers(workspaceId);
  const updateRole = useUpdateMemberRole(workspaceId);
  const removeMember = useRemoveMember(workspaceId);

  const isOwner = workspace.data?.role === "OWNER";

  return (
    <WorkspaceLayout>
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-4 py-3.5 sm:px-5 sm:py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Workspace Members</h2>
            <p className="text-xs text-slate-500">Team access aur roles manage karo</p>
          </div>
          {membersQuery.data && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              {membersQuery.data.length} members
            </span>
          )}
        </div>

        {membersQuery.isLoading && (
          <p className="p-4 text-sm text-slate-500 sm:p-5">Loading members...</p>
        )}
        {membersQuery.isError && (
          <p className="p-4 text-sm text-red-600 sm:p-5">{getErrorMessage(membersQuery.error)}</p>
        )}

        <div className="divide-y divide-slate-100">
          {(membersQuery.data as RawMember[] | undefined)?.map((member, idx) => {
            const nestedUser =
              member.user ||
              (typeof member.userId === "object" && member.userId !== null
                ? member.userId
                : undefined);
            const displayName = member.name || nestedUser?.name || "Workspace Member";
            const displayEmail = member.email || nestedUser?.email || "";
            const memberId = member.id || member._id || String(idx);
            const initials = displayName
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();
            const targetIsOwner = member.role === "OWNER";

            return (
              <div
                key={memberId}
                className="flex flex-col justify-between gap-3 px-4 py-3.5 transition hover:bg-slate-50/60 sm:flex-row sm:items-center sm:px-5 sm:py-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 sm:h-10 sm:w-10">
                    {initials || "M"}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{displayName}</p>
                    {displayEmail && (
                      <p className="truncate text-xs text-slate-500">{displayEmail}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 sm:gap-3">
                  {isOwner && !targetIsOwner ? (
                    <select
                      value={member.role}
                      onChange={(e) =>
                        updateRole.mutate({
                          memberId,
                          role: e.target.value as Role,
                        })
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 sm:px-3"
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="MEMBER">MEMBER</option>
                    </select>
                  ) : (
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        targetIsOwner
                          ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {member.role}
                    </span>
                  )}

                  {isOwner && !targetIsOwner && (
                    <button
                      type="button"
                      onClick={() => removeMember.mutate(memberId)}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </WorkspaceLayout>
  );
}