import { Input } from "@/components/ui/input";
import type { AmountMode } from "@/lib/settle";
import { sanitizeAmount } from "@/lib/split";

type Props = {
  mode: AmountMode;
  onModeChange: (mode: AmountMode) => void;
  allLabel: string | null;
  suggestionLabel: string | null;
  amountText: string;
  onAmountChange: (text: string) => void;
};

type OptionProps = { checked: boolean; disabled?: boolean; onSelect: () => void; children: React.ReactNode };

function Option({ checked, disabled = false, onSelect, children }: OptionProps) {
  return (
    <label className={`flex min-h-11 items-center gap-3 text-sm ${disabled ? "opacity-50" : ""}`}>
      <input type="radio" name="amount-mode" checked={checked} disabled={disabled} onChange={onSelect} className="size-4 accent-accent" />
      {children}
    </label>
  );
}

// Amount options (spec D23): settle the whole balance, the suggested payment, or a custom amount
export function AmountOptions({ mode, onModeChange, allLabel, suggestionLabel, amountText, onAmountChange }: Props) {
  return (
    <fieldset className="grid gap-1">
      <legend className="mb-1 text-[13px] font-semibold">Amount</legend>
      <Option checked={mode === "all"} disabled={allLabel === null} onSelect={() => onModeChange("all")}>
        {allLabel ? `Settle all: ${allLabel}` : "Settle all: nothing owed with this person"}
      </Option>
      <Option checked={mode === "suggested"} disabled={suggestionLabel === null} onSelect={() => onModeChange("suggested")}>
        {suggestionLabel ? `Suggested: ${suggestionLabel}` : "Suggested: nothing to suggest for this person"}
      </Option>
      <Option checked={mode === "custom"} onSelect={() => onModeChange("custom")}>
        Custom amount
      </Option>
      {mode === "custom" && (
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
