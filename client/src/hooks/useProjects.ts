import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { Project } from "../types";

export function useProjects(workspaceId: string) {
  return useQuery({
    queryKey: ["workspace", workspaceId, "projects"],
    enabled: Boolean(workspaceId),
    queryFn: async () => {
      const { data } = await api.get<{ projects: Project[] }>(`/workspaces/${workspaceId}/projects`);
      return data.projects;
    },
  });
}

export function useCreateProject(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { name: string; description?: string }) => {
      const { data } = await api.post<{ project: Project }>(`/workspaces/${workspaceId}/projects`, body);
      return data.project;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "projects"] });
      queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "stats"] });
    },
  });
}