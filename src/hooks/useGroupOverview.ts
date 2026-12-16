import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import { useIdle } from "@/hooks/useIdle";
import { IDLE_STOP_MS, pollDelay } from "@/lib/polling";

export const groupOverviewKey = (groupId: string) => ["group", groupId, "overview"];

// One request returns everything the group screen shows (spec 7.1). While the tab is visible and
// the user is active it re-checks every ~30 s; "no-cache" makes the browser send If-None-Match, so
// an unchanged group costs a 304 (spec 7.5). TanStack also refetches on focus and reconnect.
export function useGroupOverview(groupId: string) {
  const idle = useIdle(IDLE_STOP_MS);

  return useQuery({
    queryKey: groupOverviewKey(groupId),
    queryFn: async () =>
      unwrap(
        await api.GET("/api/v1/groups/{group_id}/overview", {
          params: { path: { group_id: groupId } },
          cache: "no-cache",
        }),
      ),
    refetchInterval: idle ? false : (query) => pollDelay(query.state.fetchFailureCount),
    refetchIntervalInBackground: false,
  });
}
