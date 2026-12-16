import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { isApiCode, saveErrorMessage } from "@/api/errors";
import { WarningBanner } from "@/components/WarningBanner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useDeleteGroup } from "@/hooks/useDeleteGroup";
import { useModalParam } from "@/hooks/useModalParam";
import { useOnline } from "@/hooks/useOnline";

type Props = { groupId: string; groupName: string; onClose: () => void };

// Deleting hides the group for everyone, so the user has to type its name first
export function DeleteGroupDialog({ groupId, groupName, onClose }: Props) {
  const [typed, setTyped] = useState("");
  const deleteGroup = useDeleteGroup(groupId);
  const navigate = useNavigate();
  const { open } = useModalParam();
  const online = useOnline();
  const needsSettling = isApiCode(deleteGroup.error, "BALANCE_NOT_ZERO");
  const canDelete = typed.trim() === groupName && !deleteGroup.isPending && online;

  function confirm() {
    deleteGroup.mutate(undefined, {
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
          <DialogTitle className="text-lg font-semibold">Delete {groupName}?</DialogTitle>
          <DialogDescription>It will disappear for everyone in the group. This can’t be undone from the app.</DialogDescription>
        </DialogHeader>
        <label htmlFor="delete-group-name" className="text-[13px] font-semibold">
          Type the group name to confirm
        </label>
        <Input
          id="delete-group-name"
          autoComplete="off"
          placeholder={groupName}
          className="h-12 text-base"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
        />
        {needsSettling ? (
          <WarningBanner
            action={
              <Button variant="link" className="h-auto justify-start p-0 text-owe underline" onClick={() => open("settle")}>
                Settle up
              </Button>
            }
          >
            Everyone must be settled up before the group can be deleted.
          </WarningBanner>
        ) : (
          deleteGroup.error && (
            <p role="alert" className="text-sm text-danger">
              {saveErrorMessage(deleteGroup.error)}
            </p>
          )
        )}
        <DialogFooter>
          <Button variant="outline" className="h-11 px-5" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" className="h-11 px-5" disabled={!canDelete} onClick={confirm}>
            Delete group
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
