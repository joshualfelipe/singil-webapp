import { Link, Navigate, useParams } from "react-router";
import { isApiStatus } from "@/api/errors";
import { buttonVariants } from "@/components/ui/button";
import { useMe } from "@/hooks/useMe";
import { cn } from "@/lib/utils";

const MESSAGES: Record<number, string> = {
  403: "You don’t have access to this group",
  404: "This group no longer exists",
};

// Shown instead of "Try again" when the group is forbidden or gone: send the user back
export function GroupAccessCard({ error }: { error: unknown }) {
  const status = isApiStatus(error, 404) ? 404 : 403;
  const { groupId } = useParams();
  const { data: me } = useMe();

  // An admin who opens a group link is not a member: show the admin view instead
  if (status === 403 && me?.is_admin && groupId) return <Navigate to={`/admin/groups/${groupId}`} replace />;

  return (
    <div role="alert" className="rounded-card border border-line bg-card p-4">
      <p className="mb-3 text-sm">{MESSAGES[status]}</p>
      <Link to="/groups" className={cn(buttonVariants(), "h-11")}>
        Back to groups
      </Link>
    </div>
  );
}
