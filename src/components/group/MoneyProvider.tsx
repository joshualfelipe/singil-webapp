import type { ReactNode } from "react";
import { CurrencyContext } from "@/hooks/useMoney";
import type { Currency } from "@/lib/money";

// Everything inside a group shows amounts in that group's currency
export function MoneyProvider({ currency, children }: { currency: Currency; children: ReactNode }) {
  return <CurrencyContext.Provider value={currency}>{children}</CurrencyContext.Provider>;
}
