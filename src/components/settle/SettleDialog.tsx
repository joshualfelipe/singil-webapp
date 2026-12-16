import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { saveErrorMessage } from "@/api/errors";
import type { components } from "@/api/schema";
import { FIELD_CLASS, Field } from "@/components/expense/Field";
import { ResponsiveDialog } from "@/components/ResponsiveDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useModalParam } from "@/hooks/useModalParam";
import { useOnline } from "@/hooks/useOnline";
import { useCreateSettlement, useUndoSettlement } from "@/hooks/useSettlements";
import { formatDate, todayInAppZone } from "@/lib/dates";
import { formatPeso } from "@/lib/money";
import { toastError } from "@/lib/notify";
import { amountError, creditors } from "@/lib/settle";
import { centavosToInput, parsePesoToCentavos, sanitizeAmount } from "@/lib/split";

type Members = components["schemas"]["MemberResponse"][];
type Balances = components["schemas"]["PairwiseBalance"][];
type Props = { groupId: string; members: Members; balances: Balances; meId: string };

const FORM_ID = "settle-form";
const UNDO_MS = 6000;

function OpenSettleDialog({ groupId, members, balances, meId, onClose }: Props & { onClose: () => void }) {
  const owedList = creditors(
    members.filter((m) => m.user_id !== meId),
    balances,
  );
  const [personId, setPersonId] = useState(owedList[0]?.member.user_id ?? "");
  const [amountText, setAmountText] = useState(() => centavosToInput(owedList[0]?.owed ?? 0));
  const [date, setDate] = useState(todayInAppZone);
  const createSettlement = useCreateSettlement(groupId);
  const undoSettlement = useUndoSettlement();
  const online = useOnline();

  const selected = owedList.find((c) => c.member.user_id === personId);
  const owed = selected?.owed ?? 0;
  const amount = parsePesoToCentavos(amountText);
  const error = amountError(amount, owed);
  const canSave = !!selected && !!amount && amount > 0 && !error && !!date && !createSettlement.isPending && online;

  function choosePerson(id: string) {
    setPersonId(id);
    setAmountText(centavosToInput(owedList.find((c) => c.member.user_id === id)?.owed ?? 0));
  }

  // Undo runs after this dialog has closed, so it uses the promise: mutate() callbacks stop at unmount
  function undo(settlementId: string) {
    undoSettlement
      .mutateAsync(settlementId)
      .then(() => toast.success("Payment undone"))
      .catch((err) => toastError(err, () => undo(settlementId)));
  }

  // Paying everything uses settle-all with the amount on screen, so the server refuses (409) if the balance moved
  function requestBody() {
    if (amount === owed) return { with_user: personId, settle_all: true as const, expected_amount_centavos: owed };
    return { from_user: meId, to_user: personId, amount_centavos: amount!, settled_on: date };
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!canSave) return;
    createSettlement.mutate(requestBody(), {
      onSuccess: ({ item }) => {
        toast("Payment recorded", { duration: UNDO_MS, action: { label: "Undo", onClick: () => undo(item.id) } });
        onClose();
      },
    });
  }

  return (
    <ResponsiveDialog
      open
      onClose={onClose}
      title="Settle up"
      maxWidth={480}
      dirty={createSettlement.isPending}
      footer={
        <Button type="submit" form={FORM_ID} className="h-12 w-full" disabled={!canSave}>
          Record payment
        </Button>
      }
    >
      {owedList.length === 0 ? (
        <p className="text-sm text-muted-foreground">You don’t owe anyone in this group.</p>
      ) : (
        <form id={FORM_ID} onSubmit={submit} className="grid gap-4">
          <Field label="Who are you paying?" htmlFor="settle-person">
            <select id="settle-person" className={FIELD_CLASS} value={personId} onChange={(e) => choosePerson(e.target.value)}>
              {owedList.map(({ member, owed: amountOwed }) => (
                <option key={member.user_id} value={member.user_id}>
                  {member.name} · you owe {formatPeso(amountOwed)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Amount you’re paying" htmlFor="settle-amount">
            <div className="relative">
              <span className="absolute top-1/2 left-3 -translate-y-1/2 text-xl font-semibold text-muted-foreground">₱</span>
              <Input
                id="settle-amount"
                inputMode="decimal"
                placeholder="0.00"
                autoComplete="off"
                className="h-14 pl-9 text-xl"
                value={amountText}
                onChange={(event) => setAmountText(sanitizeAmount(event.target.value))}
              />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">You owe {formatPeso(owed)} in total. Lower it to pay part of it.</p>
          </Field>
          <Field label="Date" htmlFor="settle-date">
            <input id="settle-date" type="date" className={FIELD_CLASS} value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          {error && (
            <p role="status" className="text-sm text-danger">
              {error}
            </p>
          )}
          {selected && canSave && (
            <p className="rounded-lg bg-muted p-3 text-sm">
              You pay {selected.member.name} {formatPeso(amount!)} on {formatDate(date)}
            </p>
          )}
          {createSettlement.error && (
            <p role="alert" className="text-sm text-danger">
              {saveErrorMessage(createSettlement.error)}
            </p>
          )}
        </form>
      )}
    </ResponsiveDialog>
  );
}

export function SettleDialog(props: Props) {
  const { modal, close } = useModalParam();

  // Mounted only while open, so the form starts fresh every time
  return modal === "settle" ? <OpenSettleDialog {...props} onClose={close} /> : null;
}
