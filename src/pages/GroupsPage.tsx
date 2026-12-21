import { loadErrorMessage } from "@/api/errors";
import { ErrorCard } from "@/components/ErrorCard";
import { BalanceSummary } from "@/components/groups/BalanceSummary";
import { GroupCard } from "@/components/groups/GroupCard";
import { GroupListSkeleton } from "@/components/groups/GroupListSkeleton";
import { NewGroupDialog } from "@/components/groups/NewGroupDialog";
import { Button } from "@/components/ui/button";
import { useAfterDelay } from "@/hooks/useAfterDelay";
import { useMe } from "@/hooks/useMe";
import { useModalParam } from "@/hooks/useModalParam";

// Groups where you owe money come first, since those are the ones to act on; the rest keep their order
function oweFirst<T extends { my_net_centavos: number }>(groups: T[]): T[] {
  return [...groups].sort((a, b) => Number(b.my_net_centavos < 0) - Number(a.my_net_centavos < 0));
}

function EmptyState() {
  return (
    <div className="rounded-card border border-line bg-card p-6 text-center">
      <p className="font-semibold">No groups yet</p>
      <p className="text-sm text-muted-foreground">Create a group to start splitting expenses.</p>
    </div>
  );
}

export default function GroupsPage() {
  const me = useMe();
  const { open } = useModalParam();
  const showSkeleton = useAfterDelay(me.isPending);

  return (
    <main className="mx-auto max-w-3xl p-4">
      <header className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Groups</h1>
        <Button onClick={() => open("new-group")}>New group</Button>
      </header>
      {showSkeleton && <GroupListSkeleton />}
      {me.isError && <ErrorCard onRetry={() => me.refetch()} message={loadErrorMessage(me.error)} />}
      {me.data?.groups.length === 0 && <EmptyState />}
      {me.data && me.data.groups.length > 0 && <BalanceSummary groups={me.data.groups} />}
      {me.data && me.data.groups.length > 0 && (
        <ul className="grid gap-3">
          {oweFirst(me.data.groups).map((group) => (
            <GroupCard key={group.id} group={group} />
          ))}
        </ul>
      )}
      <NewGroupDialog />
    </main>
  );
}
