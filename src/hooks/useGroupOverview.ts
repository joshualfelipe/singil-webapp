import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import { useIdle } from "@/hooks/useIdle";
import { IDLE_STOP_MS, pollDelay } from "@/lib/polling";
import { useViewAs } from "@/lib/viewAs";

export const groupOverviewKey = (groupId: string) => ["group", groupId, "overview"];
// An admin viewing as a member keeps that copy apart; every admin query starts with ["group", id, "admin"]
export const adminKey = (groupId: string) => ["group", groupId, "admin"];

// One request returns everything the group screen shows (spec 7.1). While the tab is visible and
// the user is active it re-checks every ~10 s; "no-cache" makes the browser send If-None-Match, so
// an unchanged group costs a 304 (spec 7.5). TanStack also refetches on focus and reconnect.
export function useGroupOverview(groupId: string) {
  const idle = useIdle(IDLE_STOP_MS);
  const viewAs = useViewAs();

  return useQuery({
    queryKey: viewAs ? [...adminKey(groupId), "as", viewAs.memberId, "overview"] : groupOverviewKey(groupId),
    queryFn: async () =>
      viewAs
        ? unwrap(
            await api.GET("/api/v1/admin/groups/{group_id}/as/{member_id}/overview", {
              params: { path: { group_id: groupId, member_id: viewAs.memberId } },
            }),
          )
        : unwrap(
            await api.GET("/api/v1/groups/{group_id}/overview", {
              params: { path: { group_id: groupId } },
              cache: "no-cache",
            }),
          ),
    refetchInterval: idle ? false : (query) => pollDelay(query.state.fetchFailureCount),
    refetchIntervalInBackground: false,
  });
}
