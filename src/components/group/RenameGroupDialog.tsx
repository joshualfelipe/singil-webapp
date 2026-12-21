import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { saveErrorMessage } from "@/api/errors";
import { DeleteGroupDialog } from "@/components/group/DeleteGroupDialog";
import { CurrencySelect } from "@/components/CurrencySelect";
import { ResponsiveDialog } from "@/components/ResponsiveDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOnline } from "@/hooks/useOnline";
import { useModalParam } from "@/hooks/useModalParam";
import { useUpdateGroup } from "@/hooks/useRenameGroup";
import type { Currency } from "@/lib/money";

const MAX_NAME_LENGTH = 80;
const FORM_ID = "rename-group-form";

type Props = { groupId: string; currentName: string; currentCurrency: Currency; createdBy: string; meId: string };

function OpenRenameDialog({ groupId, currentName, currentCurrency, createdBy, meId, onClose }: Props & { onClose: () => void }) {
  const [name, setName] = useState(currentName);
  const [currency, setCurrency] = useState(currentCurrency);
  const [deleting, setDeleting] = useState(false);
  const renameGroup = useUpdateGroup(groupId);
  const online = useOnline();
  const trimmed = name.trim();
  const changed = trimmed !== currentName || currency !== currentCurrency;
  const canSave = trimmed !== "" && changed && !renameGroup.isPending && online;

  function submit(event: FormEvent) {
    event.preventDefault();
    renameGroup.mutate({ name: trimmed, currency }, {
      onSuccess: () => {
        toast.success("Group updated");
        onClose();
      },
    });
  }

  return (
    <ResponsiveDialog
      open
      onClose={onClose}
      title="Edit group"
      maxWidth={440}
      dirty={changed}
      footer={
        <Button type="submit" form={FORM_ID} loading={renameGroup.isPending} className="h-12 w-full" disabled={!canSave}>
          Save changes
        </Button>
      }
    >
      <form id={FORM_ID} onSubmit={submit}>
        <label htmlFor="group-name" className="mb-1 block text-[13px] font-semibold">
          Group name
        </label>
        <Input
          id="group-name"
          value={name}
          maxLength={MAX_NAME_LENGTH}
          onChange={(event) => setName(event.target.value)}
          className="h-12 text-base"
          autoFocus
        />
        <label htmlFor="group-currency" className="mt-4 mb-1 block text-[13px] font-semibold">
          Currency
        </label>
        <CurrencySelect id="group-currency" value={currency} onChange={setCurrency} />
        {currency !== currentCurrency && (
          <p className="mt-1 text-sm text-muted-foreground">
            Amounts keep their numbers; only the currency label changes. Nothing is converted.
          </p>
        )}
        {renameGroup.error && (
          <p role="alert" className="mt-1 text-sm text-danger">
            {saveErrorMessage(renameGroup.error)}
          </p>
        )}
      </form>
      {meId === createdBy && (
        <Button variant="outline" className="mt-6 h-11 w-full text-danger" disabled={!online} onClick={() => setDeleting(true)}>
          Delete group
        </Button>
      )}
      {deleting && <DeleteGroupDialog groupId={groupId} groupName={currentName} onClose={() => setDeleting(false)} />}
    </ResponsiveDialog>
  );
}

export function RenameGroupDialog(props: Props) {
  const { modal, close } = useModalParam();

  // Mounted only while open, so the field starts from the current name every time
  return modal === "rename" ? <OpenRenameDialog {...props} onClose={close} /> : null;
}
