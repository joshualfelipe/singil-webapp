import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import { applyOverview } from "@/hooks/applyOverview";

// The reply is the same whether or not the email has an account (spec 8), so the UI only shows it
export function useAddMember(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (email: string) =>
      unwrap(await api.POST("/api/v1/groups/{group_id}/members", { params: { path: { group_id: groupId } }, body: { email } })),
    onSuccess: ({ overview }) => applyOverview(queryClient, groupId, overview),
  });
}
