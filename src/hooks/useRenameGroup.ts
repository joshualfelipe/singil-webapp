import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import { applyOverview } from "@/hooks/applyOverview";
import type { Currency } from "@/lib/money";

export function useUpdateGroup(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: { name: string; currency: Currency }) =>
      unwrap(await api.PATCH("/api/v1/groups/{group_id}", { params: { path: { group_id: groupId } }, body })),
    onSuccess: ({ overview }) => applyOverview(queryClient, groupId, overview),
  });
}
