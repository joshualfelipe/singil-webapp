import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { saveErrorMessage } from "@/api/errors";
import type { components } from "@/api/schema";
import { FIELD_CLASS, Field, SELECT_CLASS } from "@/components/expense/Field";
import { ResponsiveDialog } from "@/components/ResponsiveDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useModalParam } from "@/hooks/useModalParam";
import { useOnline } from "@/hooks/useOnline";
import { useCreateSettlement, useUndoSettlement } from "@/hooks/useSettlements";
import { formatDate, todayInAppZone } from "@/lib/dates";
import { useCurrency, useMoney } from "@/hooks/useMoney";
import { currencySymbol } from "@/lib/money";
import { toastError } from "@/lib/notify";
import { amountError, openBalances, paymentParties } from "@/lib/settle";
import { centavosToInput, parsePesoToCentavos, sanitizeAmount } from "@/lib/split";

type Members = components["schemas"]["MemberResponse"][];
type Balances = components["schemas"]["PairwiseBalance"][];
type Props = { groupId: string; members: Members; balances: Balances; meId: string };

const FORM_ID = "settle-form";
const UNDO_MS = 6000;

function OpenSettleDialog({ groupId, members, balances, meId, withUser, onClose }: Props & { withUser: string | null; onClose: () => void }) {
  const openList = openBalances(
    members.filter((m) => m.user_id !== meId),
    balances,
  );
  // ?with=<user> (from the Remove dialog) starts on that person, else the biggest balance
  const first = openList.find((c) => c.member.user_id === withUser) ?? openList[0];
  const [personId, setPersonId] = useState(first?.member.user_id ?? "");
  const [amountText, setAmountText] = useState(() => centavosToInput(first?.owed ?? 0));
  const [date, setDate] = useState(todayInAppZone);
  const money = useMoney();
  const currency = useCurrency();
  const createSettlement = useCreateSettlement(groupId);
  const undoSettlement = useUndoSettlement();
  const online = useOnline();

  const selected = openList.find((c) => c.member.user_id === personId);
  const owed = selected?.owed ?? 0;
  const direction = selected?.direction ?? "paid";
  const amount = parsePesoToCentavos(amountText);
  const error = amountError(amount, owed);
  const canSave = !!selected && !!amount && amount > 0 && !error && !!date && !createSettlement.isPending && online;

  function choosePerson(id: string) {
    setPersonId(id);
    setAmountText(centavosToInput(openList.find((c) => c.member.user_id === id)?.owed ?? 0));
  }

  // Undo runs after this dialog has closed, so it uses the promise: mutate() callbacks stop at unmount
  function undo(settlementId: string) {
    undoSettlement
      .mutateAsync(settlementId)
      .then(() => toast.success("Payment undone"))
      .catch((err) => toastError(err, () => undo(settlementId)));
  }

  // Settling everything uses settle-all (the server picks the direction) with the amount on screen, so the server refuses (409) if the balance moved
  function requestBody() {
    if (amount === owed) return { with_user: personId, settle_all: true as const, expected_amount_centavos: owed };
    return { ...paymentParties(direction, meId, personId), amount_centavos: amount!, settled_on: date };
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
        <Button type="submit" form={FORM_ID} loading={createSettlement.isPending} className="h-12 w-full" disabled={!canSave}>
          Record payment
        </Button>
      }
    >
      {openList.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing to settle. Everyone in this group is settled up with you.</p>
      ) : (
        <form id={FORM_ID} onSubmit={submit} className="grid gap-4">
          <Field label="Settle with" htmlFor="settle-person">
            <select id="settle-person" className={SELECT_CLASS} value={personId} onChange={(e) => choosePerson(e.target.value)}>
              {openList.map(({ member, owed: open, direction: dir }) => (
                <option key={member.user_id} value={member.user_id}>
                  {member.name} · {dir === "paid" ? "you owe" : "owes you"} {money(open)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={direction === "paid" ? "Amount you’re paying" : "Amount you received"} htmlFor="settle-amount">
            <div className="relative">
              <span className="absolute top-1/2 left-3 -translate-y-1/2 text-xl font-semibold text-muted-foreground">{currencySymbol(currency)}</span>
              <Input
                id="settle-amount"
                inputMode="decimal"
                placeholder="0.00"
                autoComplete="off"
                className="h-14 pl-9 text-xl md:text-xl"
                value={amountText}
                onChange={(event) => setAmountText(sanitizeAmount(event.target.value))}
              />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{direction === "paid" ? "You owe" : `${selected?.member.name} owes you`} {money(owed)} in total. Lower it for a partial payment.</p>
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
              {direction === "paid" ? `You pay ${selected.member.name}` : `${selected.member.name} pays you`} {money(amount!)} on {formatDate(date)}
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
  const { modal, withUser, close } = useModalParam();

  // Mounted only while open, so the form starts fresh every time
  return modal === "settle" ? <OpenSettleDialog {...props} withUser={withUser} onClose={close} /> : null;
}
