import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import type { components } from "@/api/schema";
import { ME_KEY } from "@/hooks/useMe";

type Me = components["schemas"]["MeResponse"];

// Non-creators only, and only at a zero balance; the server enforces both.
// The group leaves my cached list, so the caller can go straight back to /groups.
export function useLeaveGroup(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () =>
      unwrap(await api.DELETE("/api/v1/groups/{group_id}/members/me", { params: { path: { group_id: groupId } } })),
    onSuccess: () => {
      queryClient.setQueryData<Me>(ME_KEY, (me) => me && { ...me, groups: me.groups.filter((group) => group.id !== groupId) });
    },
  });
}
