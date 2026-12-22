import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";
import { adminKey } from "@/hooks/useGroupOverview";

// Every group, optionally filtered by name
export function useAdminGroups(search: string) {
  return useQuery({
    queryKey: ["admin", "groups", search],
    queryFn: async () => unwrap(await api.GET("/api/v1/admin/groups", { params: { query: { q: search } } })),
  });
}

// The whole-group ledger, one page at a time; mutations reload it through adminKey
export function useAdminLedger(groupId: string) {
  return useInfiniteQuery({
    queryKey: [...adminKey(groupId), "ledger"],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) =>
      unwrap(await api.GET("/api/v1/admin/groups/{group_id}", { params: { path: { group_id: groupId }, query: { page: pageParam } } })),
    getNextPageParam: (last, pages) => (last.has_more ? pages.length : undefined),
  });
}
