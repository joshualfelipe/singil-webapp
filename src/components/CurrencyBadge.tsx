import { currencySymbol } from "@/lib/money";

// A round badge with the currency sign: ₱, $, ¥, ฿
export function CurrencyBadge({ currency, className = "size-7 text-sm" }: { currency: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-muted font-semibold text-foreground ${className}`}
    >
      {currencySymbol(currency)}
    </span>
  );
}
