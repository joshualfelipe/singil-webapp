import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import type { components } from "@/api/schema";
import { ME_KEY } from "@/hooks/useMe";

type Me = components["schemas"]["MeResponse"];

// Hiding only changes my own list; the cached group flips at once so the card moves without a refetch
export function useHideGroup(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (hidden: boolean) =>
      unwrap(await api.PUT("/api/v1/groups/{group_id}/hidden", { params: { path: { group_id: groupId } }, body: { hidden } })),
    onSuccess: ({ hidden }) => {
      queryClient.setQueryData<Me>(
        ME_KEY,
        (me) => me && { ...me, groups: me.groups.map((group) => (group.id === groupId ? { ...group, hidden } : group)) },
      );
    },
  });
}
