import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import { applyOverview } from "@/hooks/applyOverview";

// Only the group creator can remove people, and only at a zero balance; the server enforces both
export function useRemoveMember(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string) =>
      unwrap(
        await api.DELETE("/api/v1/groups/{group_id}/members/{user_id}", {
          params: { path: { group_id: groupId, user_id: userId } },
        }),
      ),
    onSuccess: ({ overview }) => applyOverview(queryClient, groupId, overview),
  });
}
