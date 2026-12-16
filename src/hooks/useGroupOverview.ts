import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";

export const groupOverviewKey = (groupId: string) => ["group", groupId, "overview"];

// One request returns everything the group screen shows (spec 7.1)
export function useGroupOverview(groupId: string) {
  return useQuery({
    queryKey: groupOverviewKey(groupId),
    queryFn: async () =>
      unwrap(await api.GET("/api/v1/groups/{group_id}/overview", { params: { path: { group_id: groupId } } })),
  });
}
