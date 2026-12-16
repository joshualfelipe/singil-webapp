import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";

export const expenseKey = (expenseId: string) => ["expense", expenseId];

// Loaded only when the edit modal opens (spec 7.1)
export function useExpense(expenseId: string) {
  return useQuery({
    queryKey: expenseKey(expenseId),
    queryFn: async () =>
      unwrap(await api.GET("/api/v1/expenses/{expense_id}", { params: { path: { expense_id: expenseId } } })),
  });
}
