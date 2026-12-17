import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";

const KEY = ["notifications"];
const POLL_MS = 30_000;

// The unread badge, checked every 30 seconds while the tab is visible
export function useUnreadCount() {
  return useQuery({
    queryKey: [...KEY, "unread"],
    queryFn: async () =>
      unwrap(await api.GET("/api/v1/me/notifications/unread-count")),
    refetchInterval: POLL_MS,
    refetchIntervalInBackground: false,
  });
}

// The list is loaded only while the bell is open, newest first
export function useNotifications(enabled: boolean) {
  return useInfiniteQuery({
    queryKey: [...KEY, "list"],
    enabled,
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET("/api/v1/me/notifications", {
          params: { query: { cursor: pageParam } },
        }),
      ),
    getNextPageParam: (last) => last.next_cursor ?? undefined,
  });
}

export function useMarkAllRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () =>
      unwrap(await api.POST("/api/v1/me/notifications/read")),
    onSuccess: (result) => queryClient.setQueryData([...KEY, "unread"], result),
  });
}
