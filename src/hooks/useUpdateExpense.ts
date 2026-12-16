import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import type { components } from "@/api/schema";
import { applyOverview } from "@/hooks/applyOverview";
import { expenseKey } from "@/hooks/useExpense";

type ExpenseBody = components["schemas"]["ExpenseRequest"];

// `expected_updated_at` makes the server answer 409 CONFLICT if someone else edited meanwhile
export function useUpdateExpense(expenseId: string, expectedUpdatedAt: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: ExpenseBody) =>
      unwrap(
        await api.PATCH("/api/v1/expenses/{expense_id}", {
          params: { path: { expense_id: expenseId } },
          body: { ...body, expected_updated_at: expectedUpdatedAt },
        }),
      ),
    onSuccess: ({ item, overview }) => {
      applyOverview(queryClient, item.group_id, overview);
      queryClient.setQueryData(expenseKey(expenseId), item);
    },
  });
}
