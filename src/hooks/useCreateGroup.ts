import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import { applyCreatedGroup } from "@/hooks/applyOverview";
import { useIdempotencyKey } from "@/hooks/useIdempotencyKey";

export function useCreateGroup() {
  const queryClient = useQueryClient();
  const idempotency = useIdempotencyKey();

  return useMutation({
    mutationFn: async (name: string) =>
      unwrap(await api.POST("/api/v1/groups", { params: { header: idempotency.headersFor(name) }, body: { name } })),
    onSuccess: ({ item, overview }) => {
      idempotency.renew();
      applyCreatedGroup(queryClient, item, overview);
    },
  });
}
