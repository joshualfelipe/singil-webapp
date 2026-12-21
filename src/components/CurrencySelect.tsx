import { Check, ChevronDown } from "lucide-react";
import { Popover } from "radix-ui";
import { useState } from "react";
import { CurrencyBadge } from "@/components/CurrencyBadge";
import { CURRENCIES, type Currency } from "@/lib/money";

type Props = { id: string; value: Currency; onChange: (currency: Currency) => void };

// A picker with a badge per currency; the native select cannot show icons
export function CurrencySelect({ id, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const selected = CURRENCIES.find((currency) => currency.code === value);

  function choose(code: Currency) {
    onChange(code);
    setOpen(false);
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        id={id}
        type="button"
        className="flex h-12 w-full items-center gap-3 rounded-md border bg-background px-3 text-left text-base"
      >
        <CurrencyBadge currency={value} />
        <span className="flex-1 truncate">
          {value} · {selected?.name}
        </span>
        <ChevronDown aria-hidden className="mr-1 size-5 text-muted-foreground" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          className="z-[100] w-(--radix-popover-trigger-width) rounded-md border bg-popover p-1 text-popover-foreground shadow-md"
        >
          <ul role="listbox" aria-label="Currency">
            {CURRENCIES.map(({ code, name }) => (
              <li key={code} role="option" aria-selected={code === value}>
                <button
                  type="button"
                  className="flex min-h-11 w-full items-center gap-3 rounded-md px-2 text-left hover:bg-muted"
                  onClick={() => choose(code)}
                >
                  <CurrencyBadge currency={code} />
                  <span className="flex-1">
                    {code} · {name}
                  </span>
                  {code === value && <Check aria-hidden className="size-4" />}
                </button>
              </li>
            ))}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
