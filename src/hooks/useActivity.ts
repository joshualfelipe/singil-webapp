import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import { adminKey } from "@/hooks/useGroupOverview";
import { useViewAs } from "@/lib/viewAs";

// The audit log is loaded only when its tab is open (spec 7.1) and pages by cursor, newest first.
// It is marked stale when the group's version moves, so it refetches only while open.
// An admin (in the ledger or viewing as a member) reads the whole log, not one person's part of it.
export function useActivity(groupId: string, asAdmin = false) {
  const viewingAs = useViewAs() !== null;
  const admin = asAdmin || viewingAs;

  return useInfiniteQuery({
    queryKey: admin ? [...adminKey(groupId), "activity"] : ["group", groupId, "activity"],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => {
      const params = { path: { group_id: groupId }, query: { cursor: pageParam } };
      return unwrap(
        admin ? await api.GET("/api/v1/admin/groups/{group_id}/activity", { params }) : await api.GET("/api/v1/groups/{group_id}/activity", { params }),
      );
    },
    getNextPageParam: (last) => last.next_cursor ?? undefined,
  });
}
