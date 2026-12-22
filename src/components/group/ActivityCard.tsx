import { loadErrorMessage } from "@/api/errors";
import type { components } from "@/api/schema";
import { ErrorCard } from "@/components/ErrorCard";
import { Card, Row } from "@/components/group/Card";
import { Pager } from "@/components/group/Pager";
import { RowsSkeleton } from "@/components/group/RowsSkeleton";
import { useActivity } from "@/hooks/useActivity";
import { useAfterDelay } from "@/hooks/useAfterDelay";
import { useMoney } from "@/hooks/useMoney";
import { usePager } from "@/hooks/usePager";
import { describeActivity } from "@/lib/activity";
import { formatTimestamp } from "@/lib/dates";
import { withFormerMembers } from "@/lib/history";

type Members = components["schemas"]["MemberResponse"][];
type Entry = components["schemas"]["ActivityEntry"];

function ActivityRow({ entry, members, meId }: { entry: Entry; members: Members; meId: string }) {
  const { text, lines } = describeActivity(entry, members, meId, useMoney());

  return (
    <Row striped>
      <div className="min-w-0">
        <p className="font-semibold">
          {text}
          {entry.by_admin && <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-accent">Admin</span>}
        </p>
        <p className="text-sm text-muted-foreground">{formatTimestamp(entry.created_at)}</p>
        {lines.map((line) => (
          <p key={line} className="text-sm text-muted-foreground">
            {line}
          </p>
        ))}
      </div>
    </Row>
  );
}

// The audit log of the group: who did what, with before and after for edits
type CardProps = { groupId: string; members: Members; meId: string; asAdmin?: boolean };

export function ActivityCard({ groupId, members, meId, asAdmin = false }: CardProps) {
  const activity = useActivity(groupId, asAdmin);
  const showSkeleton = useAfterDelay(activity.isPending);
  const entries = activity.data?.pages.flatMap((page) => page.items) ?? [];
  const pager = usePager({
    items: entries,
    hasMore: !!activity.hasNextPage,
    fetching: activity.isFetchingNextPage,
    fetchMore: activity.fetchNextPage,
  });
  const people = withFormerMembers(members, ...(activity.data?.pages ?? []).map((page) => page.former_members));

  if (activity.isError) return <ErrorCard onRetry={() => activity.refetch()} message={loadErrorMessage(activity.error)} />;

  return (
    <Card>
      <h2 className="text-[17px] font-semibold">Activity</h2>
      <p className="text-sm text-muted-foreground">Everything that changed in this group, newest first</p>
      {showSkeleton && <RowsSkeleton label="Loading activity" />}
      {activity.data && entries.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No activity yet.</p>}
      {pager.rows.map((entry) => (
        <ActivityRow key={entry.id} entry={entry} members={people} meId={meId} />
      ))}
      <Pager pager={pager} />
    </Card>
  );
}
