import type { Direction } from "@/lib/settle";

const OPTIONS: { value: Direction; label: string }[] = [
  { value: "paid", label: "You paid" },
  { value: "received", label: "You received" },
];

type Props = { value: Direction; disabled?: boolean; onChange: (direction: Direction) => void };

// Segmented control; follows the suggestion while "Suggested" is chosen
export function DirectionToggle({ value, disabled = false, onChange }: Props) {
  return (
    <div role="group" aria-label="Payment direction" className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          disabled={disabled}
          onClick={() => onChange(option.value)}
          className={`h-11 rounded-md text-sm font-semibold disabled:cursor-default ${
            value === option.value ? "bg-card text-accent shadow-xs" : "text-muted-foreground"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
