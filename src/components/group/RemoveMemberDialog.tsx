import { toast } from "sonner";
import { isApiCode, saveErrorMessage } from "@/api/errors";
import type { components } from "@/api/schema";
import { WarningBanner } from "@/components/WarningBanner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useModalParam } from "@/hooks/useModalParam";
import { useOnline } from "@/hooks/useOnline";
import { useMoney } from "@/hooks/useMoney";
import type { Money } from "@/lib/money";
import { useRemoveMember } from "@/hooks/useRemoveMember";

type Member = components["schemas"]["MemberResponse"];
type Props = { groupId: string; groupName: string; member: Member; balanceWithMe: number; onClose: () => void };

// Why removal is blocked; the server's rule is on their whole-group balance, so a zero balance with me can still be blocked
function openBalanceMessage(name: string, balanceWithMe: number, money: Money): string {
  if (balanceWithMe > 0) return `${name} owes you ${money(balanceWithMe)}. Settle up before removing them.`;
  if (balanceWithMe < 0) return `You owe ${name} ${money(-balanceWithMe)}. Settle up before removing them.`;
  return `${name} still has an open balance with someone else in this group.`;
}

// Button-only confirmation, so it stays a centered dialog on mobile too (spec section 9)
export function RemoveMemberDialog({ groupId, groupName, member, balanceWithMe, onClose }: Props) {
  const money = useMoney();
  const removeMember = useRemoveMember(groupId);
  const { open } = useModalParam();
  const online = useOnline();
  const needsSettling = isApiCode(removeMember.error, "BALANCE_NOT_ZERO");

  const settleLink = (
    <Button variant="link" className="h-auto justify-start p-0 text-owe underline" onClick={() => open("settle", { with: member.user_id })}>
      Settle up
    </Button>
  );

  function confirm() {
    removeMember.mutate(member.user_id, {
      onSuccess: ({ item }) => {
        toast.success(item.message);
        onClose();
      },
    });
  }

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-[420px] gap-4" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            Remove {member.name} from {groupName}?
          </DialogTitle>
          <DialogDescription>They will lose access. You can add them back later.</DialogDescription>
        </DialogHeader>
        {needsSettling ? (
          <WarningBanner action={balanceWithMe !== 0 ? settleLink : undefined}>{openBalanceMessage(member.name, balanceWithMe, money)}</WarningBanner>
        ) : (
          removeMember.error && (
            <p role="alert" className="text-sm text-danger">
              {saveErrorMessage(removeMember.error)}
            </p>
          )
        )}
        <DialogFooter>
          <Button variant="outline" className="h-11 px-5" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" loading={removeMember.isPending} className="h-11 px-5" disabled={removeMember.isPending || !online} onClick={confirm}>
            Remove
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
