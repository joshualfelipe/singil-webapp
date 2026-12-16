import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";

type View = "active" | "settled";

const historyQuery = (groupId: string, view: View, cursor?: string) =>
  api.GET("/api/v1/groups/{group_id}/history", { params: { path: { group_id: groupId }, query: { view, cursor } } });

// Settled history is not part of the overview, so it loads when the tab is opened (spec 7.1).
// Mutations mark ["group", id, "history"] stale, and it refetches only while this tab is open.
export function useSettledHistory(groupId: string) {
  return useInfiniteQuery({
    queryKey: ["group", groupId, "history", "settled"],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => unwrap(await historyQuery(groupId, "settled", pageParam)),
    getNextPageParam: (last) => last.next_cursor ?? undefined,
  });
}

// The first page of active History arrives with the overview; this loads the pages after it.
// The overview version is part of the key, so any change to the group drops the extra pages.
export function useMoreHistory(groupId: string, version: number, firstCursor: string | null) {
  return useInfiniteQuery({
    queryKey: ["group", groupId, "history", "active", version],
    enabled: false,
    initialPageParam: firstCursor ?? undefined,
    queryFn: async ({ pageParam }) => unwrap(await historyQuery(groupId, "active", pageParam)),
    getNextPageParam: (last) => last.next_cursor ?? undefined,
  });
}
