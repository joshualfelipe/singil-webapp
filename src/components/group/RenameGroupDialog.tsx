import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { saveErrorMessage } from "@/api/errors";
import { ResponsiveDialog } from "@/components/ResponsiveDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOnline } from "@/hooks/useOnline";
import { useModalParam } from "@/hooks/useModalParam";
import { useRenameGroup } from "@/hooks/useRenameGroup";

const MAX_NAME_LENGTH = 80;
const FORM_ID = "rename-group-form";

type Props = { groupId: string; currentName: string };

function OpenRenameDialog({ groupId, currentName, onClose }: Props & { onClose: () => void }) {
  const [name, setName] = useState(currentName);
  const renameGroup = useRenameGroup(groupId);
  const online = useOnline();
  const trimmed = name.trim();
  const canSave = trimmed !== "" && trimmed !== currentName && !renameGroup.isPending && online;

  function submit(event: FormEvent) {
    event.preventDefault();
    renameGroup.mutate(trimmed, {
      onSuccess: () => {
        toast.success("Group renamed");
        onClose();
      },
    });
  }

  return (
    <ResponsiveDialog
      open
      onClose={onClose}
      title="Rename group"
      maxWidth={440}
      dirty={trimmed !== currentName}
      footer={
        <Button type="submit" form={FORM_ID} className="h-12 w-full" disabled={!canSave}>
          Save name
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
        {renameGroup.error && (
          <p role="alert" className="mt-1 text-sm text-danger">
            {saveErrorMessage(renameGroup.error)}
          </p>
        )}
      </form>
    </ResponsiveDialog>
  );
}

export function RenameGroupDialog(props: Props) {
  const { modal, close } = useModalParam();

  // Mounted only while open, so the field starts from the current name every time
  return modal === "rename" ? <OpenRenameDialog {...props} onClose={close} /> : null;
}
