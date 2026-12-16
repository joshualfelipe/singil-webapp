import { useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { saveErrorMessage } from "@/api/errors";
import { ErrorCard } from "@/components/ErrorCard";
import { LoadingScreen } from "@/components/LoadingScreen";
import { Button } from "@/components/ui/button";
import { useInvitePreview, useJoinGroup } from "@/hooks/useInvite";
import { clearAfterLogin } from "@/lib/afterLogin";
import { toastError } from "@/lib/notify";

export default function JoinPage() {
  const { token = "" } = useParams();
  const navigate = useNavigate();
  const preview = useInvitePreview(token);
  const join = useJoinGroup(token);

  useEffect(clearAfterLogin, []);

  function joinGroup() {
    join.mutate(undefined, {
      onSuccess: ({ group_id }) =>
        navigate(`/groups/${group_id}`, { replace: true }),
      onError: (error) => toastError(error, joinGroup),
    });
  }

  if (preview.isPending) return <LoadingScreen />;
  if (preview.isError) {
    return (
      <main className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-md items-center justify-center p-4 text-center">
        <div className="w-full">
          <ErrorCard
            message={saveErrorMessage(preview.error)}
            actionLabel="Go back to dashboard"
            onRetry={() => navigate("/groups")}
          />
        </div>
      </main>
    );
  }

  const { group_name, member_count, already_member } = preview.data;

  return (
    <main className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-md items-center justify-center p-4 text-center">
      <div className="w-full rounded-card border border-line bg-card p-5">
        <h1 className="text-xl font-semibold">
          {already_member
            ? `You’re already in “${group_name}”`
            : `Join “${group_name}”?`}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {member_count} {member_count === 1 ? "person" : "people"} already in
          this group.
        </p>
        <Button
          className="mt-4 h-12 w-full"
          loading={join.isPending}
          onClick={joinGroup}
        >
          {already_member ? "Open group" : "Join group"}
        </Button>
      </div>
    </main>
  );
}
