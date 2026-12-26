import { useQuery } from "@tanstack/react-query";
import { api, getErrorMessage } from "../lib/api";

type Activity = {
  _id: string;
  user: { name: string } | null;
  action: string;
  taskTitle: string;
  createdAt: string;
};

export default function ActivityHistory({ workspaceId }: { workspaceId: string }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["workspace", workspaceId, "activities"],
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      const res = await api.get<{ activities: Activity[] }>(
        `/workspaces/${workspaceId}/activities`
      );
      return res.data.activities;
    },
  });

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="mb-3 text-sm font-semibold text-slate-900">Activity history</h3>

      {isLoading && <p className="text-sm text-slate-500">Loading...</p>}
      {error && <p className="text-sm text-red-600">{getErrorMessage(error)}</p>}
      {data?.length === 0 && <p className="text-sm text-slate-500">Abhi koi activity nahi.</p>}

      <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
        {data?.map((a) => (
          <li key={a._id} className="py-2 text-sm text-slate-700">
            <b>{a.user?.name ?? "Member"}</b> ne "{a.taskTitle}" task {a.action} kiya
            <span className="block text-xs text-slate-400">
              {new Date(a.createdAt).toLocaleString("en-IN")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}