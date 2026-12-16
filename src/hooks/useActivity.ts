import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";

// The audit log is loaded only when its tab is open (spec 7.1) and pages by cursor, newest first.
// It is marked stale when the group's version moves, so it refetches only while open.
export function useActivity(groupId: string) {
  return useInfiniteQuery({
    queryKey: ["group", groupId, "activity"],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(await api.GET("/api/v1/groups/{group_id}/activity", { params: { path: { group_id: groupId }, query: { cursor: pageParam } } })),
    getNextPageParam: (last) => last.next_cursor ?? undefined,
  });
}
