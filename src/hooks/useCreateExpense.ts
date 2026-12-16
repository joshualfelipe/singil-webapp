import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import type { components } from "@/api/schema";
import { applyOverview } from "@/hooks/applyOverview";
import { useIdempotencyKey } from "@/hooks/useIdempotencyKey";

type ExpenseBody = components["schemas"]["ExpenseRequest"];

export function useCreateExpense(groupId: string) {
  const queryClient = useQueryClient();
  const idempotency = useIdempotencyKey();

  return useMutation({
    mutationFn: async (body: ExpenseBody) =>
      unwrap(
        await api.POST("/api/v1/groups/{group_id}/expenses", {
          params: { path: { group_id: groupId }, header: idempotency.headersFor(body) },
          body,
        }),
      ),
    onSuccess: ({ overview }) => {
      idempotency.renew();
      applyOverview(queryClient, groupId, overview);
    },
  });
}
