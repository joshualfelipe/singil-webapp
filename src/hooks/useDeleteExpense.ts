import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import { applyOverview } from "@/hooks/applyOverview";

const expensePath = { params: (expenseId: string) => ({ path: { expense_id: expenseId } }) };

// Soft delete: the expense leaves History and balances, and can be restored
export function useDeleteExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (expenseId: string) =>
      unwrap(await api.DELETE("/api/v1/expenses/{expense_id}", { params: expensePath.params(expenseId) })),
    onSuccess: ({ item, overview }) => applyOverview(queryClient, item.group_id, overview),
  });
}

export function useRestoreExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (expenseId: string) =>
      unwrap(await api.POST("/api/v1/expenses/{expense_id}/restore", { params: expensePath.params(expenseId) })),
    onSuccess: ({ item, overview }) => applyOverview(queryClient, item.group_id, overview),
  });
}
