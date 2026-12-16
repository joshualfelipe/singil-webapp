import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { saveErrorMessage } from "@/api/errors";
import type { components } from "@/api/schema";
import { FIELD_CLASS, Field } from "@/components/expense/Field";
import { ResponsiveDialog } from "@/components/ResponsiveDialog";
import { AmountOptions } from "@/components/settle/AmountOptions";
import { DirectionToggle } from "@/components/settle/DirectionToggle";
import { Button } from "@/components/ui/button";
import { useModalParam } from "@/hooks/useModalParam";
import { useOnline } from "@/hooks/useOnline";
import { useCreateSettlement, useUndoSettlement } from "@/hooks/useSettlements";
import { formatDate, todayInAppZone } from "@/lib/dates";
import { formatPeso, describePairwise } from "@/lib/money";
import { toastError } from "@/lib/notify";
import {
  allSuggestion,
  type AmountMode,
  balanceWith,
  defaultMode,
  type Direction,
  directionFromBalance,
  overpayWarning,
  paymentParties,
  resolveSelection,
  suggestionFor,
} from "@/lib/settle";
import { parsePesoToCentavos } from "@/lib/split";

type Members = components["schemas"]["MemberResponse"][];
type Balances = components["schemas"]["PairwiseBalance"][];
type Suggested = components["schemas"]["SuggestedPayment"][];
type Props = { groupId: string; members: Members; balances: Balances; suggested: Suggested; meId: string };

const FORM_ID = "settle-form";
const UNDO_MS = 6000;

// The person with the biggest open balance first, so the common case is one tap
function defaultPerson(others: Members, balances: Balances): string {
  const byBalance = [...others].sort(
    (a, b) => Math.abs(balanceWith(balances, b.user_id)) - Math.abs(balanceWith(balances, a.user_id)),
  );
  return byBalance[0]?.user_id ?? "";
}

function OpenSettleDialog({ groupId, members, balances, suggested, meId, onClose }: Props & { onClose: () => void }) {
  const others = members.filter((m) => m.user_id !== meId);
  const [personId, setPersonId] = useState(() => defaultPerson(others, balances));
  const [chosen, setChosen] = useState<AmountMode>(() =>
    defaultMode(suggestionFor(suggested, meId, personId), balanceWith(balances, personId)),
  );
  const [direction, setDirection] = useState<Direction>(() => directionFromBalance(balanceWith(balances, personId)));
  const [amountText, setAmountText] = useState("");
  const [date, setDate] = useState(todayInAppZone);
  const createSettlement = useCreateSettlement(groupId);
  const undoSettlement = useUndoSettlement();
  const online = useOnline();

  const person = others.find((m) => m.user_id === personId);
  const balance = balanceWith(balances, personId);
  const suggestion = suggestionFor(suggested, meId, personId);
  const selection = resolveSelection({
    chosen,
    suggestion,
    balance,
    customDirection: direction,
    customAmount: parsePesoToCentavos(amountText),
  });
  const { mode, direction: effectiveDirection, amount } = selection;
  const warning = person && amount ? overpayWarning(effectiveDirection, balance, amount, person.name) : null;
  const canSave = !!person && !!amount && amount > 0 && !!date && !createSettlement.isPending && online;

  function choosePerson(id: string) {
    const nextBalance = balanceWith(balances, id);
    setPersonId(id);
    setChosen(defaultMode(suggestionFor(suggested, meId, id), nextBalance));
    setDirection(directionFromBalance(nextBalance));
    setAmountText("");
  }

  // Undo runs after this dialog has closed, so it uses the promise: mutate() callbacks stop at unmount
  function undo(settlementId: string) {
    undoSettlement
      .mutateAsync(settlementId)
      .then(() => toast.success("Payment undone"))
      .catch((error) => toastError(error, () => undo(settlementId)));
  }

  // Settle all sends the amount on screen so the server can refuse (409) if the balance moved
  function requestBody() {
    if (mode === "all") return { with_user: personId, settle_all: true as const, expected_amount_centavos: amount! };
    return { ...paymentParties(effectiveDirection, meId, personId), amount_centavos: amount!, settled_on: date };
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
      dirty={amountText !== ""}
      footer={
        <Button type="submit" form={FORM_ID} className="h-12 w-full" disabled={!canSave}>
          Record payment
        </Button>
      }
    >
      {others.length === 0 ? (
        <p className="text-sm text-muted-foreground">Add people to this group before settling up.</p>
      ) : (
        <form id={FORM_ID} onSubmit={submit} className="grid gap-4">
          <DirectionToggle value={effectiveDirection} disabled={mode !== "custom"} onChange={setDirection} />
          <Field label="Settle with" htmlFor="settle-person">
            <select id="settle-person" className={FIELD_CLASS} value={personId} onChange={(e) => choosePerson(e.target.value)}>
              {others.map((member) => (
                <option key={member.user_id} value={member.user_id}>
                  {member.name} · {describePairwise(balanceWith(balances, member.user_id)).label}
                </option>
              ))}
            </select>
          </Field>
          <AmountOptions
            mode={mode}
            onModeChange={setChosen}
            allLabel={allLabel(balance, person?.name ?? "")}
            suggestionLabel={suggestion ? suggestionText(suggestion, person?.name ?? "") : null}
            amountText={amountText}
            onAmountChange={setAmountText}
          />
          <Field label="Date" htmlFor="settle-date">
            <input id="settle-date" type="date" className={FIELD_CLASS} value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          {warning && (
            <p role="status" className="text-sm text-owe">
              Heads up: {warning} You can still record it.
            </p>
          )}
          {person && amount ? (
            <p className="rounded-lg bg-muted p-3 text-sm">
              {effectiveDirection === "paid" ? `You paid ${person.name}` : `${person.name} paid you`} {formatPeso(amount)} on{" "}
              {formatDate(date)}
            </p>
          ) : null}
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

function allLabel(balance: number, name: string): string | null {
  const all = allSuggestion(balance);
  return all ? suggestionText(all, name) : null;
}

function suggestionText(suggestion: { direction: Direction; amount: number }, name: string): string {
  const amount = formatPeso(suggestion.amount);
  return suggestion.direction === "paid" ? `You pay ${name} ${amount}` : `${name} pays you ${amount}`;
}

export function SettleDialog(props: Props) {
  const { modal, close } = useModalParam();

  // Mounted only while open, so the form starts fresh every time
  return modal === "settle" ? <OpenSettleDialog {...props} onClose={close} /> : null;
}
