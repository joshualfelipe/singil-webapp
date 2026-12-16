import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useInviteLink } from "@/hooks/useInviteLink";
import { useOnline } from "@/hooks/useOnline";
import { toastError } from "@/lib/notify";

// Creator only: copy the invite link, or reset it so old copies stop working
export function InviteLinkSection({ groupId }: { groupId: string }) {
  const invite = useInviteLink(groupId);
  const online = useOnline();

  function copy(reset: boolean) {
    invite.mutate(reset, {
      onSuccess: async (url) => {
        await navigator.clipboard?.writeText(url).catch(() => undefined);
        toast.success(
          reset
            ? "New link copied. The old link no longer works"
            : "Invite link copied",
        );
      },
      onError: (error) => toastError(error, () => copy(reset)),
    });
  }

  return (
    <div className="mt-6">
      <h3 className="text-[15px] font-semibold">Invite link</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Anyone with this link can join the group after signing in. The link
        works for 1 day. Only share it with people you trust.
      </p>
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
          disabled={!online || invite.isPending}
          onClick={() => copy(true)}
        >
          Reset link
        </Button>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Reset makes a new link for another day and the old one stops working.
      </p>
    </div>
  );
}
