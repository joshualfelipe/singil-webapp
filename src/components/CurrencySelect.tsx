import { ChevronDown } from "lucide-react";
import { CURRENCIES, type Currency } from "@/lib/money";

type Props = { id: string; value: Currency; onChange: (currency: Currency) => void };

// A custom arrow, so it sits well inside the field instead of at the very edge
export function CurrencySelect({ id, value, onChange }: Props) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as Currency)}
        className="h-12 w-full appearance-none rounded-md border bg-background pr-11 pl-3 text-base"
      >
        {CURRENCIES.map(({ code, name }) => (
          <option key={code} value={code}>
            {code} · {name}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}
