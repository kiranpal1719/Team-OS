import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { Role, WorkspaceMember } from "../types";

export function useMembers(workspaceId: string) {
  return useQuery({
    queryKey: ["workspace", workspaceId, "members"],
    enabled: Boolean(workspaceId),
    queryFn: async () => {
      const { data } = await api.get<{ members: WorkspaceMember[] }>(`/workspaces/${workspaceId}/members`);
      return data.members;
    },
  });
}

export function useUpdateMemberRole(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ memberId, role }: { memberId: string; role: Role }) => {
      const { data } = await api.patch<{ member: WorkspaceMember }>(
        `/workspaces/${workspaceId}/members/${memberId}/role`,
        { role }
      );
      return data.member;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "members"] });
    },
  });
}

export function useRemoveMember(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (memberId: string) => {
      await api.delete(`/workspaces/${workspaceId}/members/${memberId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "members"] });
      queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "stats"] });
    },
  });
}