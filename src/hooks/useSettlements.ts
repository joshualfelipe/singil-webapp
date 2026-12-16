import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import type { components } from "@/api/schema";
import { applyOverview } from "@/hooks/applyOverview";

type PaymentBody = components["schemas"]["SettlementRequest"];

// Record a payment between two members; returns {item, overview} like every mutation
export function useCreateSettlement(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: PaymentBody) =>
      unwrap(await api.POST("/api/v1/groups/{group_id}/settlements", { params: { path: { group_id: groupId } }, body })),
    onSuccess: ({ overview }) => applyOverview(queryClient, groupId, overview),
  });
}

// Undo a payment (soft delete); the settled items re-open if the balance changes
export function useUndoSettlement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (settlementId: string) =>
      unwrap(await api.DELETE("/api/v1/settlements/{settlement_id}", { params: { path: { settlement_id: settlementId } } })),
    onSuccess: ({ item, overview }) => applyOverview(queryClient, item.group_id, overview),
  });
}
