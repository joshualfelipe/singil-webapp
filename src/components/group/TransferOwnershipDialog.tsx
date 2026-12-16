import { useState } from "react";
import { toast } from "sonner";
import { saveErrorMessage } from "@/api/errors";
import type { components } from "@/api/schema";
import { Field, SELECT_CLASS } from "@/components/expense/Field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useOnline } from "@/hooks/useOnline";
import { useTransferOwnership } from "@/hooks/useTransferOwnership";

type Member = components["schemas"]["MemberResponse"];
type Props = { groupId: string; groupName: string; candidates: Member[]; onClose: () => void };

// Button-only confirmation, so it stays a centered dialog on mobile too (spec section 9)
export function TransferOwnershipDialog({ groupId, groupName, candidates, onClose }: Props) {
  const [newOwnerId, setNewOwnerId] = useState(candidates[0]?.user_id ?? "");
  const transfer = useTransferOwnership(groupId);
  const online = useOnline();
  const newOwner = candidates.find((member) => member.user_id === newOwnerId);

  function confirm() {
    transfer.mutate(newOwnerId, {
      onSuccess: () => {
        toast.success(`${newOwner?.name} now owns ${groupName}`);
        onClose();
      },
    });
  }

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-[420px] gap-4" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Transfer ownership</DialogTitle>
          <DialogDescription>
            The new owner can remove people and delete {groupName}. You stay in the group as a member, and you can leave once you are settled up.
          </DialogDescription>
        </DialogHeader>
        <Field label="New owner" htmlFor="new-owner">
          <select id="new-owner" className={SELECT_CLASS} value={newOwnerId} onChange={(event) => setNewOwnerId(event.target.value)}>
            {candidates.map((member) => (
              <option key={member.user_id} value={member.user_id}>
                {member.name}
              </option>
            ))}
          </select>
        </Field>
        {transfer.error && (
          <p role="alert" className="text-sm text-danger">
            {saveErrorMessage(transfer.error)}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" className="h-11 px-5" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={transfer.isPending} className="h-11 px-5" disabled={!newOwner || transfer.isPending || !online} onClick={confirm}>
            Transfer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
