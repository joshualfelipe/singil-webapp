import { CURRENCIES, type Currency } from "@/lib/money";

type Props = { id: string; value: Currency; onChange: (currency: Currency) => void };

export function CurrencySelect({ id, value, onChange }: Props) {
  return (
    <select
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value as Currency)}
      className="h-12 w-full rounded-md border bg-background px-3 text-base"
    >
      {CURRENCIES.map(({ code, name }) => (
        <option key={code} value={code}>
          {code} · {name}
        </option>
      ))}
    </select>
  );
}
