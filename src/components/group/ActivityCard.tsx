import { loadErrorMessage } from "@/api/errors";
import type { components } from "@/api/schema";
import { ErrorCard } from "@/components/ErrorCard";
import { Card, Row } from "@/components/group/Card";
import { LoadMoreButton } from "@/components/group/LoadMoreButton";
import { RowsSkeleton } from "@/components/group/RowsSkeleton";
import { useActivity } from "@/hooks/useActivity";
import { useAfterDelay } from "@/hooks/useAfterDelay";
import { describeActivity } from "@/lib/activity";
import { formatTimestamp } from "@/lib/dates";
import { withFormerMembers } from "@/lib/history";

type Members = components["schemas"]["MemberResponse"][];
type Entry = components["schemas"]["ActivityEntry"];

function ActivityRow({ entry, members, meId }: { entry: Entry; members: Members; meId: string }) {
  const { text, lines } = describeActivity(entry, members, meId);

  return (
    <Row striped>
      <div className="min-w-0">
        <p className="font-semibold">{text}</p>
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
export function ActivityCard({ groupId, members, meId }: { groupId: string; members: Members; meId: string }) {
  const activity = useActivity(groupId);
  const showSkeleton = useAfterDelay(activity.isPending);
  const entries = activity.data?.pages.flatMap((page) => page.items) ?? [];
  const people = withFormerMembers(members, ...(activity.data?.pages ?? []).map((page) => page.former_members));

  if (activity.isError) return <ErrorCard onRetry={() => activity.refetch()} message={loadErrorMessage(activity.error)} />;

  return (
    <Card>
      <h2 className="text-[17px] font-semibold">Activity</h2>
      <p className="text-sm text-muted-foreground">Everything that changed in this group, newest first</p>
      {showSkeleton && <RowsSkeleton label="Loading activity" />}
      {activity.data && entries.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No activity yet.</p>}
      {entries.map((entry) => (
        <ActivityRow key={entry.id} entry={entry} members={people} meId={meId} />
      ))}
      {activity.hasNextPage && <LoadMoreButton loading={activity.isFetchingNextPage} onClick={() => activity.fetchNextPage()} />}
    </Card>
  );
}
