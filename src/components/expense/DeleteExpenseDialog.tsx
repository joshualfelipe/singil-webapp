import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useDeleteExpense, useRestoreExpense } from "@/hooks/useDeleteExpense";
import { useModalParam } from "@/hooks/useModalParam";

const UNDO_MS = 6000;

function OpenDeleteDialog({ expenseId, onClose }: { expenseId: string; onClose: () => void }) {
  const deleteExpense = useDeleteExpense();
  const restoreExpense = useRestoreExpense();

  // Undo runs after this dialog has closed, so it uses the promise: mutate() callbacks stop at unmount
  function undo() {
    restoreExpense
      .mutateAsync(expenseId)
      .then(() => toast.success("Expense restored"))
      .catch(() => toast.error("Could not restore the expense. Try again"));
  }

  function confirm() {
    deleteExpense.mutate(expenseId, {
      onSuccess: () => {
        toast("Expense deleted", { duration: UNDO_MS, action: { label: "Undo", onClick: undo } });
        onClose();
      },
    });
  }

  return (
    // Stays a centered dialog on mobile too (spec section 9)
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-[420px]" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Delete this expense?</DialogTitle>
          <DialogDescription>It leaves History and balances. You can undo it right after.</DialogDescription>
        </DialogHeader>
        {deleteExpense.error && (
          <p role="alert" className="text-sm text-danger">
            {deleteExpense.error.message}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" className="h-11 px-5" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" className="h-11 px-5" disabled={deleteExpense.isPending} onClick={confirm}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteExpenseDialog() {
  const { modal, expenseId, close } = useModalParam();

  return modal === "delete" && expenseId ? <OpenDeleteDialog expenseId={expenseId} onClose={close} /> : null;
}
