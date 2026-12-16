import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import { applyCreatedGroup } from "@/hooks/applyOverview";

export function useCreateGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => unwrap(await api.POST("/api/v1/groups", { body: { name } })),
    onSuccess: ({ item, overview }) => applyCreatedGroup(queryClient, item, overview),
  });
}
