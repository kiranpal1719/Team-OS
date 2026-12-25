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
  WorkspaceMember,
} from "../types";

export interface TaskFilters {
  page?: number;
  limit?: number;
  status?: TaskStatus | "";
  priority?: TaskPriority | "";
  projectId?: string;
  search?: string;
  assignee?: string;
}

interface BackendTask {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  taskType?: TaskType;
  dueDate?: string | null;
  project?: {
    id: string;
    name: string;
    emoji?: string;
  } | null;
  assignee?: {
    id: string;
    name: string;
    email: string;
  } | null;
}

interface BackendTasksResponse {
  success?: boolean;
  tasks: BackendTask[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface BackendMember {
  id: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
  joinedAt?: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

interface BackendMembersResponse {
  success?: boolean;
  members: BackendMember[];
}

function normalizeTask(task: BackendTask): Task {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    taskType: task.taskType ?? "TASK",
    dueDate: task.dueDate ?? null,

    projectId: task.project?.id ?? "",
    projectName: task.project?.name,
    projectEmoji: task.project?.emoji,

    assigneeId: task.assignee?.id,
    assigneeName: task.assignee?.name,
    assigneeEmail: task.assignee?.email,
  };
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
    ...(filters.assignee ? { assignee: filters.assignee } : {}),
  };

  return useQuery({
    queryKey: ["workspace", workspaceId, "tasks", params],
    enabled: Boolean(workspaceId),
    placeholderData: keepPreviousData,

    queryFn: async (): Promise<TasksResponse> => {
      const { data } = await api.get<BackendTasksResponse>(
        `/workspaces/${workspaceId}/tasks`,
        { params }
      );

      const pagination = data.pagination;

      return {
        tasks: (data.tasks ?? []).map(normalizeTask),
        total: pagination?.total ?? data.tasks?.length ?? 0,
        page: pagination?.page ?? params.page,
        limit: pagination?.limit ?? params.limit,
        totalPages: pagination?.totalPages ?? 1,
      };
    },
  });
}

export function useWorkspaceMembers(workspaceId: string) {
  return useQuery({
    queryKey: ["workspace", workspaceId, "members"],
    enabled: Boolean(workspaceId),

    queryFn: async (): Promise<WorkspaceMember[]> => {
      const { data } = await api.get<BackendMembersResponse>(
        `/workspaces/${workspaceId}/members`
      );

      return (data.members ?? []).map((member) => ({
        id: member.id,
        userId: member.user.id,
        name: member.user.name,
        email: member.user.email,
        role: member.role,
        joinedAt: member.joinedAt,
      }));
    },
  });
}

export function useCreateTask(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: {
      title: string;
      projectId: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      taskType?: TaskType;
      assignee?: string | null;
      dueDate?: string | null;
    }) => {
      const { data } = await api.post<{ task: BackendTask }>(
        `/workspaces/${workspaceId}/tasks`,
        body
      );

      return normalizeTask(data.task);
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
      const { data } = await api.patch<{ task: BackendTask }>(
        `/workspaces/${workspaceId}/tasks/${taskId}`,
        { status }
      );

      return normalizeTask(data.task);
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