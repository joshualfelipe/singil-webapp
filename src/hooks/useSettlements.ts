import { useMutation, useQueryClient } from "@tanstack/react-query";
import { groupOverviewKey } from "@/hooks/useGroupOverview";
import { api } from "@/api/client";
import { isApiCode, unwrap } from "@/api/errors";
import type { components } from "@/api/schema";
import { applyOverview } from "@/hooks/applyOverview";
import { useIdempotencyKey } from "@/hooks/useIdempotencyKey";

type PaymentBody = components["schemas"]["SettlementRequest"] | components["schemas"]["SettleAllRequest"];

// Record a payment (or settle everything with one person); returns {item, overview} like every mutation.
// A 409 BALANCE_CHANGED means the shown amount is stale: refetch so the modal shows the new one.
export function useCreateSettlement(groupId: string) {
  const queryClient = useQueryClient();
  const idempotency = useIdempotencyKey();

  return useMutation({
    mutationFn: async (body: PaymentBody) =>
      unwrap(
        await api.POST("/api/v1/groups/{group_id}/settlements", {
          params: { path: { group_id: groupId }, header: idempotency.headersFor(body) },
          body,
        }),
      ),
    onSuccess: ({ overview }) => {
      idempotency.renew();
      applyOverview(queryClient, groupId, overview);
    },
    onError: (error) => {
      if (isApiCode(error, "BALANCE_CHANGED")) queryClient.invalidateQueries({ queryKey: groupOverviewKey(groupId) });
    },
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
