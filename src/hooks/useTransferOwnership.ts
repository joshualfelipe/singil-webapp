import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import type { components } from "@/api/schema";
import { applyOverview } from "@/hooks/applyOverview";
import { ME_KEY } from "@/hooks/useMe";

type Me = components["schemas"]["MeResponse"];

// Creator only; the server enforces it. The groups list keeps the creator too, so it follows.
export function useTransferOwnership(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newOwnerId: string) =>
      unwrap(
        await api.POST("/api/v1/groups/{group_id}/transfer-ownership", {
          params: { path: { group_id: groupId } },
          body: { new_owner_id: newOwnerId },
        }),
      ),
    onSuccess: ({ item, overview }) => {
      applyOverview(queryClient, groupId, overview);
      queryClient.setQueryData<Me>(
        ME_KEY,
        (me) => me && { ...me, groups: me.groups.map((group) => (group.id === groupId ? { ...group, created_by: item.created_by } : group)) },
      );
    },
  });
}
