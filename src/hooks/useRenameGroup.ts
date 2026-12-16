import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import { applyOverview } from "@/hooks/applyOverview";

export function useRenameGroup(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) =>
      unwrap(await api.PATCH("/api/v1/groups/{group_id}", { params: { path: { group_id: groupId } }, body: { name } })),
    onSuccess: ({ overview }) => applyOverview(queryClient, groupId, overview),
  });
}
