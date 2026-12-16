import type { SplitType } from "@/lib/split";

const OPTIONS: { type: SplitType; label: string }[] = [
  { type: "equal", label: "Equal" },
  { type: "exact", label: "Exact" },
  { type: "percent", label: "%" },
  { type: "shares", label: "Shares" },
];

type Props = { value: SplitType; onChange: (type: SplitType) => void };

export function SplitTypeTabs({ value, onChange }: Props) {
  return (
    <div role="radiogroup" aria-label="Split type" className="mb-3 grid grid-cols-4 gap-1 rounded-lg bg-muted p-1">
      {OPTIONS.map(({ type, label }) => (
        <button
          key={type}
          type="button"
          role="radio"
          aria-checked={value === type}
          onClick={() => onChange(type)}
          className={`h-11 rounded-md text-sm font-semibold ${value === type ? "bg-card text-accent shadow-xs" : "text-muted-foreground"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
