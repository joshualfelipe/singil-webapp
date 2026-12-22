import { toast } from "sonner";
import { saveErrorMessage } from "@/api/errors";
import type { components } from "@/api/schema";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useMoney } from "@/hooks/useMoney";
import { useOnline } from "@/hooks/useOnline";
import { useCreateSettlement } from "@/hooks/useSettlements";
import { type ExpenseItem, memberName } from "@/lib/history";

type Members = components["schemas"]["MemberResponse"][];
type Props = { groupId: string; item: ExpenseItem; members: Members; meId: string; onClose: () => void };

// Pays my share of one expense to whoever paid it, as an ordinary payment
export function SettleExpenseDialog({ groupId, item, members, meId, onClose }: Props) {
  const createSettlement = useCreateSettlement(groupId);
  const online = useOnline();
  const money = useMoney();
  const payer = memberName(members, item.paid_by, meId);
  const share = money(item.my_share_centavos);

  function pay() {
    const body = { from_user: meId, to_user: item.paid_by, amount_centavos: item.my_share_centavos };
    createSettlement.mutate(body, {
      onSuccess: () => {
        toast.success(`Paid ${payer} ${share}`);
        onClose();
      },
    });
  }

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-[420px] gap-4" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Settle “{item.description}”</DialogTitle>
          <DialogDescription>Records a payment of your share to {payer}. You can undo it from History.</DialogDescription>
        </DialogHeader>
        <p className="text-xl font-semibold text-owe">
          You pay {payer} {share}
        </p>
        {createSettlement.error && (
          <p role="alert" className="text-sm text-danger">
            {saveErrorMessage(createSettlement.error)}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" className="h-11 px-5" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={createSettlement.isPending} className="h-11 px-5" disabled={createSettlement.isPending || !online} onClick={pay}>
            Pay {share}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
