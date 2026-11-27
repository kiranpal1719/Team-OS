import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { WorkspaceDetail, WorkspaceStats, WorkspaceSummary } from "../types";

export function useWorkspaces() {
  return useQuery({
    queryKey: ["workspaces"],
    queryFn: async () => {
      const { data } = await api.get<{ workspaces: WorkspaceSummary[] }>("/workspaces");
      return data.workspaces;
    },
  });
}

export function useCreateWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { name: string; description?: string }) => {
      const { data } = await api.post<{ workspace: WorkspaceDetail }>("/workspaces", body);
      return data.workspace;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workspaces"] }),
  });
}

export function useJoinWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { inviteCode: string }) => {
      const { data } = await api.post<{ workspaceId: string }>("/workspaces/join", body);
      return data.workspaceId;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workspaces"] }),
  });
}

export function useWorkspace(workspaceId: string) {
  return useQuery({
    queryKey: ["workspace", workspaceId],
    queryFn: async () => {
      const { data } = await api.get<{ workspace: WorkspaceDetail }>(`/workspaces/${workspaceId}`);
      return data.workspace;
    },
  });
}

export function useWorkspaceStats(workspaceId: string) {
  return useQuery({
    queryKey: ["workspace", workspaceId, "stats"],
    queryFn: async () => {
      const { data } = await api.get<{ stats: WorkspaceStats }>(`/workspaces/${workspaceId}/analytics`);
      return data.stats;
    },
  });
}