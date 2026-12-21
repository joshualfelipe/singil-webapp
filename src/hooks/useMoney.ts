import { createContext, useContext, useMemo } from "react";
import { type Currency, DEFAULT_CURRENCY, type Money, moneyIn } from "@/lib/money";

export const CurrencyContext = createContext<Currency>(DEFAULT_CURRENCY);

export function useCurrency(): Currency {
  return useContext(CurrencyContext);
}

export function useMoney(): Money {
  const currency = useCurrency();
  return useMemo(() => moneyIn(currency), [currency]);
}
