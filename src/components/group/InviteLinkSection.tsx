import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useInviteLink } from "@/hooks/useInviteLink";
import { useOnline } from "@/hooks/useOnline";
import { toastError } from "@/lib/notify";

// Creator only: copy the invite link, or reset it so old copies stop working
export function InviteLinkSection({ groupId }: { groupId: string }) {
  const invite = useInviteLink(groupId);
  const online = useOnline();
  const [confirmingReset, setConfirmingReset] = useState(false);

  function copy(reset: boolean) {
    invite.mutate(reset, {
      onSuccess: async (url) => {
        await navigator.clipboard.writeText(url).catch(() => undefined);
        toast.success(
          reset
            ? "New link copied. The old link no longer works"
            : "Invite link copied",
        );
        setConfirmingReset(false);
      },
      onError: (error) => toastError(error, () => copy(reset)),
    });
  }

  return (
    <div className="mt-6">
      <h3 className="text-[15px] font-semibold">Invite link</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Anyone with this link can join the group after signing in. Only share it
        with people you trust.
      </p>
      {confirmingReset ? (
        <div className="mt-2 flex items-center gap-2">
          <Button
            variant="outline"
            className="h-11 flex-1"
            disabled={!online}
            loading={invite.isPending}
            onClick={() => copy(true)}
          >
            Reset and copy
          </Button>
          <Button
            variant="ghost"
            className="h-11"
            onClick={() => setConfirmingReset(false)}
          >
            Cancel
          </Button>
        </div>
      ) : (
        <div className="mt-2 flex items-center gap-2">
          <Button
            variant="outline"
            className="h-11 flex-1"
            disabled={!online}
            loading={invite.isPending}
            onClick={() => copy(false)}
          >
            Copy invite link
          </Button>
          <Button
            variant="ghost"
            className="h-11"
            disabled={!online}
            onClick={() => setConfirmingReset(true)}
          >
            Reset link
          </Button>
        </div>
      )}
    </div>
  );
}
