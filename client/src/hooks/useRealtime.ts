import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getSocket } from "../lib/socket";

export function useWorkspaceRealtime(workspaceId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!workspaceId) return;

    const socket = getSocket();
    if (!socket.connected) {
      socket.connect();
    }

    socket.emit("join:workspace", workspaceId);

    const refreshTasksAndStats = () => {
      queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "tasks"] });
      queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "stats"] });
    };

    const refreshComments = (payload?: { taskId?: string }) => {
      if (payload?.taskId) {
        queryClient.invalidateQueries({
          queryKey: ["workspace", workspaceId, "task", payload.taskId, "comments"],
        });
      } else {
        queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId] });
      }
    };

    const refreshNotifications = () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    };

    socket.on("task:created", refreshTasksAndStats);
    socket.on("task:updated", refreshTasksAndStats);
    socket.on("task:deleted", refreshTasksAndStats);
    socket.on("comment:created", refreshComments);
    socket.on("notification:new", refreshNotifications);

    return () => {
      socket.emit("leave:workspace", workspaceId);
      socket.off("task:created", refreshTasksAndStats);
      socket.off("task:updated", refreshTasksAndStats);
      socket.off("task:deleted", refreshTasksAndStats);
      socket.off("comment:created", refreshComments);
      socket.off("notification:new", refreshNotifications);
    };
  }, [workspaceId, queryClient]);
}