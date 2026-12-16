import { useMutation } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";

export const inviteUrl = (token: string) =>
  `${window.location.origin}/join/${token}`;

// Creator only. `reset` replaces the token, so the old link stops working.
export function useInviteLink(groupId: string) {
  return useMutation({
    mutationFn: async (reset: boolean) => {
      const params = { params: { path: { group_id: groupId } } };
      const { token } = unwrap(
        reset
          ? await api.POST("/api/v1/groups/{group_id}/invite/reset", params)
          : await api.POST("/api/v1/groups/{group_id}/invite", params),
      );
      return inviteUrl(token);
    },
  });
}
