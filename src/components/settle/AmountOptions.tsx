import { Input } from "@/components/ui/input";
import { sanitizeAmount } from "@/lib/split";

export type AmountMode = "suggested" | "custom";

type Props = {
  mode: AmountMode;
  onModeChange: (mode: AmountMode) => void;
  suggestionLabel: string | null;
  amountText: string;
  onAmountChange: (text: string) => void;
};

function Option({ checked, disabled = false, onSelect, children }: {
  checked: boolean;
  disabled?: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <label className={`flex min-h-11 items-center gap-3 text-sm ${disabled ? "opacity-50" : ""}`}>
      <input type="radio" name="amount-mode" checked={checked} disabled={disabled} onChange={onSelect} className="size-4 accent-accent" />
      {children}
    </label>
  );
}

// Amount options (spec D23): the suggested payment with this person, or a custom amount
export function AmountOptions({ mode, onModeChange, suggestionLabel, amountText, onAmountChange }: Props) {
  const suggested = mode === "suggested" && suggestionLabel !== null;

  return (
    <fieldset className="grid gap-1">
      <legend className="mb-1 text-[13px] font-semibold">Amount</legend>
      <Option checked={suggested} disabled={suggestionLabel === null} onSelect={() => onModeChange("suggested")}>
        {suggestionLabel ? `Suggested: ${suggestionLabel}` : "Suggested: nothing to suggest for this person"}
      </Option>
      <Option checked={!suggested} onSelect={() => onModeChange("custom")}>
        Custom amount
      </Option>
      {!suggested && (
        <div className="relative">
          <span className="absolute top-1/2 left-3 -translate-y-1/2 text-xl font-semibold text-muted-foreground">₱</span>
          <Input
            aria-label="Amount in pesos"
            inputMode="decimal"
            placeholder="0.00"
            autoComplete="off"
            className="h-14 pl-9 text-xl"
            value={amountText}
            onChange={(event) => onAmountChange(sanitizeAmount(event.target.value))}
          />
        </div>
      )}
    </fieldset>
  );
}
