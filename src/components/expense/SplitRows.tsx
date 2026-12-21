import { Controller, type UseFormReturn, useWatch } from "react-hook-form";
import type { components } from "@/api/schema";
import type { ExpenseFormValues } from "@/components/expense/expenseSchema";
import { SplitTypeTabs } from "@/components/expense/SplitTypeTabs";
import { Avatar } from "@/components/group/Avatar";
import { Input } from "@/components/ui/input";
import { useCurrency, useMoney } from "@/hooks/useMoney";
import { currencySymbol } from "@/lib/money";
import { parsePesoToCentavos, sanitizeAmount, type SplitType, splitStatus } from "@/lib/split";

type Member = components["schemas"]["MemberResponse"];
type Props = { members: Member[]; meId: string; form: UseFormReturn<ExpenseFormValues> };

const VALUE_UNIT: Record<SplitType, { suffix?: string; label: string }> = {
  equal: { label: "" },
  exact: { label: "amount" },
  percent: { suffix: "%", label: "percent" },
  shares: { suffix: "shares", label: "shares" },
};

function ValueInput({ form, index, member, type }: { form: Props["form"]; index: number; member: Member; type: SplitType }) {
  const { suffix, label } = VALUE_UNIT[type];
  const symbol = currencySymbol(useCurrency());
  const prefix = type === "exact" ? symbol : undefined;

  return (
    <Controller
      control={form.control}
      name={`rows.${index}.value`}
      render={({ field }) => (
        <div className="relative w-32 shrink-0">
          {prefix && <span className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">{prefix}</span>}
          <Input
            inputMode="decimal"
            aria-label={`${member.name} ${label}`}
            className={`h-12 text-base ${prefix ? "pl-7" : ""} ${suffix ? "pr-14 text-right" : ""}`}
            value={field.value}
            onChange={(event) => field.onChange(sanitizeAmount(event.target.value))}
            onBlur={field.onBlur}
          />
          {suffix && <span className="absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground">{suffix}</span>}
        </div>
      )}
    />
  );
}

export function SplitRows({ members, meId, form }: Props) {
  const [type, amount, rows] = useWatch({ control: form.control, name: ["split_type", "amount", "rows"] });
  const status = splitStatus(type, parsePesoToCentavos(amount) ?? 0, rows, useMoney());

  // Typed values mean something different per split type, so each switch starts clean
  function chooseType(next: SplitType) {
    form.setValue("split_type", next);
    members.forEach((_, index) => form.setValue(`rows.${index}.value`, next === "shares" ? "1" : ""));
    form.trigger();
  }

  return (
    <div>
      <SplitTypeTabs value={type} onChange={chooseType} />
      <ul>
        {members.map((member, index) => (
          <li key={member.user_id} className="flex min-h-14 items-center gap-3 border-t border-line py-1">
            <label className="flex flex-1 items-center gap-3">
              <input
                type="checkbox"
                className="size-5 accent-accent"
                aria-label={member.name}
                {...form.register(`rows.${index}.included`)}
              />
              <Avatar name={member.name} />
              <span>{member.user_id === meId ? `${member.name} (me)` : member.name}</span>
            </label>
            {type !== "equal" && rows[index]?.included && (
              <ValueInput form={form} index={index} member={member} type={type} />
            )}
          </li>
        ))}
      </ul>
      <p role="status" className={`mt-3 text-sm font-semibold ${status.valid ? "text-accent" : "text-danger"}`}>
        {status.message}
      </p>
    </div>
  );
}
