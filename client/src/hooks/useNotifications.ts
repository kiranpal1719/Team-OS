import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export type AppNotification = {
  id: string;
  workspaceId: string;
  taskId?: string;
  message: string;
  read: boolean;
  createdAt: string;
};

type RawNotification = {
  _id?: string;
  id?: string;
  workspaceId: string;
  taskId?: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    refetchInterval: 15000, // socket fail ho to bhi 15 sec mein nayi notification aa jayegi
    queryFn: async (): Promise<AppNotification[]> => {
      const { data } = await api.get<{ notifications: RawNotification[] }>(
        "/notifications"
      );
      return data.notifications.map((n) => ({
        id: String(n.id ?? n._id),
        workspaceId: String(n.workspaceId),
        taskId: n.taskId ? String(n.taskId) : undefined,
        message: n.message,
        read: n.read,
        createdAt: n.createdAt,
      }));
    },
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/notifications/${id}/read`);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}