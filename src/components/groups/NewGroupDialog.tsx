import { type FormEvent, useState } from "react";
import { saveErrorMessage } from "@/api/errors";
import { CurrencySelect } from "@/components/CurrencySelect";
import { ResponsiveDialog } from "@/components/ResponsiveDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCreateGroup } from "@/hooks/useCreateGroup";
import { useOnline } from "@/hooks/useOnline";
import { useModalParam } from "@/hooks/useModalParam";
import { DEFAULT_CURRENCY, type Currency } from "@/lib/money";

const MAX_NAME_LENGTH = 80;
const FORM_ID = "new-group-form";

function OpenNewGroupDialog({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState<Currency>(DEFAULT_CURRENCY);
  const createGroup = useCreateGroup();
  const online = useOnline();
  const trimmed = name.trim();

  function submit(event: FormEvent) {
    event.preventDefault();
    createGroup.mutate({ name: trimmed, currency }, { onSuccess: onClose });
  }

  return (
    <ResponsiveDialog
      open
      onClose={onClose}
      title="New group"
      maxWidth={440}
      dirty={trimmed !== ""}
      footer={
        <Button type="submit" form={FORM_ID} loading={createGroup.isPending} className="h-12 w-full" disabled={!trimmed || createGroup.isPending || !online}>
          Create group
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
        {createGroup.error && (
          <p role="alert" className="mt-1 text-sm text-danger">
            {saveErrorMessage(createGroup.error)}
          </p>
        )}
      </form>
    </ResponsiveDialog>
  );
}

export function NewGroupDialog() {
  const { modal, close } = useModalParam();

  // Mounted only while open, so the form starts empty every time
  return modal === "new-group" ? <OpenNewGroupDialog onClose={close} /> : null;
}
