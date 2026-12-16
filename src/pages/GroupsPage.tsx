import { Link } from "react-router";
import { loadErrorMessage } from "@/api/errors";
import { ErrorCard } from "@/components/ErrorCard";
import { GroupCard } from "@/components/groups/GroupCard";
import { GroupListSkeleton } from "@/components/groups/GroupListSkeleton";
import { NewGroupDialog } from "@/components/groups/NewGroupDialog";
import { Button } from "@/components/ui/button";
import { useAfterDelay } from "@/hooks/useAfterDelay";
import { useMe } from "@/hooks/useMe";
import { useModalParam } from "@/hooks/useModalParam";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/lib/supabase";

function EmptyState() {
  return (
    <div className="rounded-card border border-line bg-card p-6 text-center">
      <p className="font-semibold">No groups yet</p>
      <p className="text-sm text-muted-foreground">Create a group to start splitting expenses.</p>
    </div>
  );
}

export default function GroupsPage() {
  const { session } = useSession();
  const me = useMe();
  const { open } = useModalParam();
  const showSkeleton = useAfterDelay(me.isPending);

  return (
    <main className="mx-auto max-w-3xl p-4">
      <header className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Groups</h1>
        <div className="flex gap-2">
          <Button onClick={() => open("new-group")}>New group</Button>
          <Button asChild variant="outline">
            <Link to="/profile">Profile</Link>
          </Button>
          <Button variant="outline" onClick={() => supabase.auth.signOut()}>
            Sign out
          </Button>
        </div>
      </header>
      <p className="mb-4 text-sm text-muted-foreground">Signed in as {session?.user.email}</p>
      {showSkeleton && <GroupListSkeleton />}
      {me.isError && <ErrorCard onRetry={() => me.refetch()} message={loadErrorMessage(me.error)} />}
      {me.data?.groups.length === 0 && <EmptyState />}
      {me.data && me.data.groups.length > 0 && (
        <ul className="grid gap-3">
          {me.data.groups.map((group) => (
            <GroupCard key={group.id} group={group} meId={session?.user.id ?? ""} />
          ))}
        </ul>
      )}
      <NewGroupDialog />
    </main>
  );
}
