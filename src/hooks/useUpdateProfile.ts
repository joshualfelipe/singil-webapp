import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import type { components } from "@/api/schema";
import { ME_KEY } from "@/hooks/useMe";

type Me = components["schemas"]["MeResponse"];

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => unwrap(await api.PATCH("/api/v1/me", { body: { name } })),
    onSuccess: ({ item }) => {
      queryClient.setQueryData<Me>(ME_KEY, (me) => me && { ...me, name: item.name });
      // Group screens show member names, so they reload to pick up the new one
      queryClient.invalidateQueries({ queryKey: ["group"] });
    },
  });
}
