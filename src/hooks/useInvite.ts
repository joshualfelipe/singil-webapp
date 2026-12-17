import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import { ME_KEY } from "@/hooks/useMe";

export function useInvitePreview(token: string) {
  return useQuery({
    queryKey: ["invite", token],
    queryFn: async () =>
      unwrap(
        await api.GET("/api/v1/invites/{token}", {
          params: { path: { token } },
        }),
      ),
    retry: false,
  });
}

export function useJoinGroup(token: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () =>
      unwrap(
        await api.POST("/api/v1/invites/{token}/join", {
          params: { path: { token } },
        }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ME_KEY }),
  });
}
