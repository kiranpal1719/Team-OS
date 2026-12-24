
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { api } from "../lib/api";

import type {
  Task,
  TaskPriority,
  TasksResponse,
  TaskStatus,
  TaskType,
} from "../types";

export interface TaskFilters {
  page?: number;
  limit?: number;
  status?: TaskStatus | "";
  priority?: TaskPriority | "";
  projectId?: string;
  search?: string;
}

export function useTasks(workspaceId: string, filters: TaskFilters) {
  const params = {
    page: filters.page ?? 1,
    limit: filters.limit ?? 10,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.priority ? { priority: filters.priority } : {}),
    ...(filters.projectId ? { projectId: filters.projectId } : {}),
    ...(filters.search?.trim()
      ? { search: filters.search.trim() }
      : {}),
  };

  return useQuery({
    queryKey: ["workspace", workspaceId, "tasks", params],
    enabled: Boolean(workspaceId),
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const { data } = await api.get<TasksResponse>(
        `/workspaces/${workspaceId}/tasks`,
        { params }
      );

      return data;
    },
  });
}

export function useCreateTask(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: {
      title: string;
      projectId: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      taskType?: TaskType;
      dueDate?: string;
    }) => {
      const { data } = await api.post<{ task: Task }>(
        `/workspaces/${workspaceId}/tasks`,
        body
      );

      return data.task;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["workspace", workspaceId, "tasks"],
      });

      queryClient.invalidateQueries({
        queryKey: ["workspace", workspaceId, "stats"],
      });
    },
  });
}

export function useUpdateTaskStatus(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      taskId,
      status,
    }: {
      taskId: string;
      status: TaskStatus;
    }) => {
      const { data } = await api.patch<{ task: Task }>(
        `/workspaces/${workspaceId}/tasks/${taskId}`,
        { status }
      );

      return data.task;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["workspace", workspaceId, "tasks"],
      });

      queryClient.invalidateQueries({
        queryKey: ["workspace", workspaceId, "stats"],
      });
    },
  });
}

export function useDeleteTask(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (taskId: string) => {
      await api.delete(
        `/workspaces/${workspaceId}/tasks/${taskId}`
      );
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["workspace", workspaceId, "tasks"],
      });

      queryClient.invalidateQueries({
        queryKey: ["workspace", workspaceId, "stats"],
      });
    },
  });
}
