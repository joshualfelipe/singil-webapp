import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { saveErrorMessage } from "@/api/errors";
import type { components } from "@/api/schema";
import { CurrencyBadge } from "@/components/CurrencyBadge";
import { FIELD_CLASS, Field, SELECT_CLASS } from "@/components/expense/Field";
import { ResponsiveDialog } from "@/components/ResponsiveDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrency } from "@/hooks/useMoney";
import { useModalParam } from "@/hooks/useModalParam";
import { useOnline } from "@/hooks/useOnline";
import { useCreateSettlement } from "@/hooks/useSettlements";
import { todayInAppZone } from "@/lib/dates";
import { parsePesoToCentavos, sanitizeAmount } from "@/lib/split";

type Members = components["schemas"]["MemberResponse"][];
type Props = { groupId: string; members: Members };

const FORM_ID = "admin-payment-form";

function OpenDialog({ groupId, members, onClose }: Props & { onClose: () => void }) {
  const [from, setFrom] = useState(members[0]?.user_id ?? "");
  const [to, setTo] = useState(members[1]?.user_id ?? "");
  const [amountText, setAmountText] = useState("");
  const [date, setDate] = useState(todayInAppZone);
  const currency = useCurrency();
  const createSettlement = useCreateSettlement(groupId);
  const online = useOnline();
  const amount = parsePesoToCentavos(amountText);
  const canSave = !!from && !!to && from !== to && !!amount && amount > 0 && !!date && !createSettlement.isPending && online;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!canSave) return;
    createSettlement.mutate(
      { from_user: from, to_user: to, amount_centavos: amount!, settled_on: date },
      {
        onSuccess: () => {
          toast.success("Payment recorded");
          onClose();
        },
      },
    );
  }

  const options = members.map((member) => (
    <option key={member.user_id} value={member.user_id}>
      {member.name}
    </option>
  ));

  return (
    <ResponsiveDialog
      open
      onClose={onClose}
      title="Record payment"
      maxWidth={480}
      dirty={createSettlement.isPending}
      footer={
        <Button type="submit" form={FORM_ID} loading={createSettlement.isPending} className="h-12 w-full" disabled={!canSave}>
          Record payment
        </Button>
      }
    >
      <form id={FORM_ID} onSubmit={submit} className="grid gap-4">
        <Field label="Who paid" htmlFor="admin-payment-from">
          <select id="admin-payment-from" className={SELECT_CLASS} value={from} onChange={(e) => setFrom(e.target.value)}>
            {options}
          </select>
        </Field>
        <Field label="Who received it" htmlFor="admin-payment-to" error={from === to ? "Pick two different people" : undefined}>
          <select id="admin-payment-to" className={SELECT_CLASS} value={to} onChange={(e) => setTo(e.target.value)}>
            {options}
          </select>
        </Field>
        <Field label="Amount" htmlFor="admin-payment-amount">
          <div className="relative">
            <CurrencyBadge currency={currency} className="absolute top-1/2 left-3 size-7 -translate-y-1/2 text-sm" />
            <Input
              id="admin-payment-amount"
              inputMode="decimal"
              placeholder="0.00"
              autoComplete="off"
              className="h-14 pl-12 text-xl md:text-xl"
              value={amountText}
              onChange={(event) => setAmountText(sanitizeAmount(event.target.value))}
            />
          </div>
        </Field>
        <Field label="Date" htmlFor="admin-payment-date">
          <input id="admin-payment-date" type="date" className={FIELD_CLASS} value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        {createSettlement.error && (
          <p role="alert" className="text-sm text-danger">
            {saveErrorMessage(createSettlement.error)}
          </p>
        )}
      </form>
    </ResponsiveDialog>
  );
}

export function AdminPaymentDialog(props: Props) {
  const { modal, close } = useModalParam();

  return modal === "admin-payment" ? <OpenDialog {...props} onClose={close} /> : null;
}
