import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { TaskComment } from "../types";

export function useTaskComments(workspaceId: string, taskId: string | null) {
  return useQuery({
    queryKey: ["workspace", workspaceId, "task", taskId, "comments"],
    enabled: Boolean(workspaceId && taskId),
    queryFn: async () => {
      const { data } = await api.get<{ comments: TaskComment[] }>(
        `/workspaces/${workspaceId}/tasks/${taskId}/comments`
      );
      return data.comments;
    },
  });
}

export function useAddComment(workspaceId: string, taskId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: string) => {
      const { data } = await api.post<{ comment: TaskComment }>(
        `/workspaces/${workspaceId}/tasks/${taskId}/comments`,
        { body }
      );
      return data.comment;
    },
    onSuccess: () => {
      if (!taskId) return;
      queryClient.invalidateQueries({
        queryKey: ["workspace", workspaceId, "task", taskId, "comments"],
      });
    },
  });
}