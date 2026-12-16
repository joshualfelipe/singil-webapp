import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

// Settled history and Activity are not in the overview. When the group's version moves (my change
// or someone else's, seen by polling) they are marked stale and refetch only if their tab is open.
export function useRefreshOnVersion(groupId: string, version: number | undefined) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (version === undefined) return;
    queryClient.invalidateQueries({ queryKey: ["group", groupId, "history"] });
    queryClient.invalidateQueries({ queryKey: ["group", groupId, "activity"] });
  }, [queryClient, groupId, version]);
}
