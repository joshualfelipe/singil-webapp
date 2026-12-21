import type { components } from "@/api/schema";
import { Card } from "@/components/group/Card";
import { ErrorCard } from "@/components/ErrorCard";
import { HistoryRows } from "@/components/group/HistoryCard";
import { Pager } from "@/components/group/Pager";
import { RowsSkeleton } from "@/components/group/RowsSkeleton";
import { loadErrorMessage } from "@/api/errors";
import { useAfterDelay } from "@/hooks/useAfterDelay";
import { usePager } from "@/hooks/usePager";
import { useSettledHistory } from "@/hooks/useHistory";
import { withFormerMembers } from "@/lib/history";

type Members = components["schemas"]["MemberResponse"][];

// Items fully paid off, read-only (spec D14); computed by the server on every read
export function SettledCard({ groupId, members, meId }: { groupId: string; members: Members; meId: string }) {
  const settled = useSettledHistory(groupId);
  const showSkeleton = useAfterDelay(settled.isPending);
  const items = settled.data?.pages.flatMap((page) => page.items) ?? [];
  const pager = usePager({
    items,
    hasMore: !!settled.hasNextPage,
    fetching: settled.isFetchingNextPage,
    fetchMore: settled.fetchNextPage,
  });
  const people = withFormerMembers(members, ...(settled.data?.pages ?? []).map((page) => page.former_members));

  if (settled.isError) return <ErrorCard onRetry={() => settled.refetch()} message={loadErrorMessage(settled.error)} />;

  return (
    <Card>
      <h2 className="text-[17px] font-semibold">Settled history</h2>
      <p className="text-sm text-muted-foreground">Items you have fully paid off. Read-only.</p>
      {showSkeleton && <RowsSkeleton label="Loading settled history" />}
      {settled.data && items.length === 0 && <p className="mt-3 text-sm text-muted-foreground">Nothing is settled yet.</p>}
      <HistoryRows items={pager.rows} members={people} meId={meId} settled />
      <Pager pager={pager} />
    </Card>
  );
}
