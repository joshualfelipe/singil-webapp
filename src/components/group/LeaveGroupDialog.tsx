import { useNavigate } from "react-router";
import { toast } from "sonner";
import { isApiCode, saveErrorMessage } from "@/api/errors";
import { WarningBanner } from "@/components/WarningBanner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLeaveGroup } from "@/hooks/useLeaveGroup";
import { useModalParam } from "@/hooks/useModalParam";
import { useOnline } from "@/hooks/useOnline";

type Props = { groupId: string; groupName: string; onClose: () => void };

// Button-only confirmation, so it stays a centered dialog on mobile too (spec section 9)
export function LeaveGroupDialog({ groupId, groupName, onClose }: Props) {
  const leaveGroup = useLeaveGroup(groupId);
  const navigate = useNavigate();
  const { open } = useModalParam();
  const online = useOnline();
  const needsSettling = isApiCode(leaveGroup.error, "BALANCE_NOT_ZERO");

  const settleLink = (
    <Button variant="link" className="h-auto justify-start p-0 text-owe underline" onClick={() => open("settle")}>
      Settle up
    </Button>
  );

  function confirm() {
    leaveGroup.mutate(undefined, {
      onSuccess: ({ item }) => {
        toast.success(item.message);
        navigate("/groups");
      },
    });
  }

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-[420px] gap-4" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Leave {groupName}?</DialogTitle>
          <DialogDescription>You will lose access. Someone can add you back later.</DialogDescription>
        </DialogHeader>
        {needsSettling ? (
          <WarningBanner action={settleLink}>Settle up first. You can only leave at a zero balance.</WarningBanner>
        ) : (
          leaveGroup.error && (
            <p role="alert" className="text-sm text-danger">
              {saveErrorMessage(leaveGroup.error)}
            </p>
          )
        )}
        <DialogFooter>
          <Button variant="outline" className="h-11 px-5" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" loading={leaveGroup.isPending} className="h-11 px-5" disabled={leaveGroup.isPending || !online} onClick={confirm}>
            Leave group
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
