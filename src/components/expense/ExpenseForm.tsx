import { Controller, type SubmitHandler, type UseFormReturn } from "react-hook-form";
import type { components } from "@/api/schema";
import { Field, FIELD_CLASS, SELECT_CLASS } from "@/components/expense/Field";
import type { ExpenseFormValues } from "@/components/expense/expenseSchema";
import { SplitRows } from "@/components/expense/SplitRows";
import { Input } from "@/components/ui/input";
import { useCurrency } from "@/hooks/useMoney";
import { currencySymbol } from "@/lib/money";
import { centavosToInput, parsePesoToCentavos, sanitizeAmount } from "@/lib/split";

type Member = components["schemas"]["MemberResponse"];

type Props = {
  formId: string;
  form: UseFormReturn<ExpenseFormValues>;
  members: Member[];
  meId: string;
  onSubmit: SubmitHandler<ExpenseFormValues>;
  error?: string;
};

function AmountField({ form }: Pick<Props, "form">) {
  const symbol = currencySymbol(useCurrency());
  return (
    <Field label="Amount" htmlFor="amount" error={form.formState.errors.amount?.message}>
      <Controller
        control={form.control}
        name="amount"
        render={({ field }) => (
          <div className="relative">
            <span className="absolute top-1/2 left-3 -translate-y-1/2 text-xl font-semibold text-muted-foreground">{symbol}</span>
            <Input
              id="amount"
              inputMode="decimal"
              placeholder="0.00"
              autoComplete="off"
              className="h-14 pl-9 text-xl md:text-xl"
              value={field.value}
              aria-invalid={!!form.formState.errors.amount}
              onChange={(event) => field.onChange(sanitizeAmount(event.target.value))}
              onBlur={() => {
                const centavos = parsePesoToCentavos(field.value);
                if (centavos !== null) field.onChange(centavosToInput(centavos));
                field.onBlur();
              }}
            />
          </div>
        )}
      />
    </Field>
  );
}

const NOTE_MAX = 500;

function NoteField({ form }: Pick<Props, "form">) {
  const length = form.watch("note").length;

  return (
    <Field label="Note (optional)" htmlFor="note" error={form.formState.errors.note?.message}>
      <textarea
        id="note"
        rows={3}
        className={`${FIELD_CLASS} h-auto py-2`}
        aria-invalid={!!form.formState.errors.note}
        {...form.register("note")}
      />
      <p className="mt-1 text-right text-xs text-muted-foreground">
        {length}/{NOTE_MAX}
      </p>
    </Field>
  );
}

export function ExpenseForm({ formId, form, members, meId, onSubmit, error }: Props) {
  const { register, formState } = form;
  const errors = formState.errors;

  return (
    <form id={formId} noValidate onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 min-[900px]:grid-cols-2">
      <section className="grid content-start gap-4">
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <Field label="Description" htmlFor="description" error={errors.description?.message}>
          <Input
            id="description"
            className="h-12 text-base"
            autoFocus
            aria-invalid={!!errors.description}
            {...register("description")}
          />
        </Field>
        <AmountField form={form} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Paid by" htmlFor="paid_by" error={errors.paid_by?.message}>
            <select id="paid_by" className={SELECT_CLASS} {...register("paid_by")}>
              {members.map((member) => (
                <option key={member.user_id} value={member.user_id}>
                  {member.user_id === meId ? "You" : member.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date" htmlFor="expense_date" error={errors.expense_date?.message}>
            <Input id="expense_date" type="date" className="h-12 text-base" {...register("expense_date")} />
          </Field>
        </div>
        <NoteField form={form} />
      </section>
      <section>
        <h3 className="mb-1 text-[13px] font-semibold">Split</h3>
        <SplitRows members={members} meId={meId} form={form} />
      </section>
    </form>
  );
}
