import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import type { components } from "@/api/schema";
import { applyOverview } from "@/hooks/applyOverview";

type ExpenseBody = components["schemas"]["ExpenseRequest"];

export function useCreateExpense(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: ExpenseBody) =>
      unwrap(await api.POST("/api/v1/groups/{group_id}/expenses", { params: { path: { group_id: groupId } }, body })),
    onSuccess: ({ overview }) => applyOverview(queryClient, groupId, overview),
  });
}
