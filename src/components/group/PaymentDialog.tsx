import { toast } from "sonner";
import { saveErrorMessage } from "@/api/errors";
import type { components } from "@/api/schema";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useMoney } from "@/hooks/useMoney";
import { useOnline } from "@/hooks/useOnline";
import { useUndoSettlement } from "@/hooks/useSettlements";
import { formatDate } from "@/lib/dates";
import { describeSettlement, type SettlementItem } from "@/lib/history";
import { TONE_CLASS } from "@/lib/tone";

type Members = components["schemas"]["MemberResponse"][];
type Props = { item: SettlementItem; members: Members; meId: string; onClose: () => void };

// A payment can only be undone from here, so one stray tap in History never reopens balances
export function PaymentDialog({ item, members, meId, onClose }: Props) {
  const undoSettlement = useUndoSettlement();
  const online = useOnline();
  const payment = describeSettlement(item, members, meId, useMoney());

  function undo() {
    undoSettlement.mutate(item.id, {
      onSuccess: () => {
        toast.success("Payment undone");
        onClose();
      },
    });
  }

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-[420px] gap-4" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Payment</DialogTitle>
          <DialogDescription>
            {formatDate(item.settled_on)} · {payment.title}
          </DialogDescription>
        </DialogHeader>
        <p className={`text-xl font-semibold ${TONE_CLASS[payment.tone]}`}>{payment.label}</p>
        <p className="text-sm text-muted-foreground">Undoing a payment reopens the balances it settled.</p>
        {undoSettlement.error && (
          <p role="alert" className="text-sm text-danger">
            {saveErrorMessage(undoSettlement.error)}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" className="h-11 px-5" onClick={onClose}>
            Close
          </Button>
          <Button variant="destructive" loading={undoSettlement.isPending} className="h-11 px-5" disabled={undoSettlement.isPending || !online} onClick={undo}>
            Undo payment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
