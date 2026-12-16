import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useOnline } from "@/hooks/useOnline";
import { useUndoSettlement } from "@/hooks/useSettlements";
import { toastError } from "@/lib/notify";

// Undoes one payment from History; the balances reopen
export function UndoPaymentButton({ settlementId }: { settlementId: string }) {
  const undoSettlement = useUndoSettlement();
  const online = useOnline();

  function undo() {
    undoSettlement.mutate(settlementId, {
      onSuccess: () => toast.success("Payment undone"),
      onError: (error) => toastError(error, undo),
    });
  }

  return (
    <Button
      variant="outline"
      size="sm"
      className="min-h-11 px-3"
      loading={undoSettlement.isPending}
      disabled={!online}
      onClick={undo}
    >
      Undo
    </Button>
  );
}
