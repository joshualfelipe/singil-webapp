import type { components } from "@/api/schema";

export type Currency = components["schemas"]["GroupDetails"]["currency"];
export type Money = (centavos: number) => string;

export const DEFAULT_CURRENCY: Currency = "PHP";

export const CURRENCIES: { code: Currency; name: string }[] = [
  { code: "PHP", name: "Philippine peso" },
  { code: "USD", name: "US dollar" },
  { code: "JPY", name: "Japanese yen" },
  { code: "SGD", name: "Singapore dollar" },
  { code: "TWD", name: "Taiwan dollar" },
  { code: "THB", name: "Thai baht" },
];

const formatters = new Map<string, Intl.NumberFormat>();

// Amounts are stored as integer hundredths of the currency (centavos) in every currency, so
// every currency shows two decimals; only display divides by 100
export function moneyIn(currency: string | undefined): Money {
  // An API that has not been updated yet sends no currency; show pesos instead of crashing
  currency ||= DEFAULT_CURRENCY;
  let format = formatters.get(currency);
  if (!format) {
    format = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: 2,
    });
    formatters.set(currency, format);
  }
  const formatter = format;
  return (centavos) => formatter.format(centavos / 100);
}

// The short sign for amount fields: ₱, $, ¥, ฿
export function currencySymbol(currency: string | undefined): string {
  currency ||= DEFAULT_CURRENCY;
  const parts = new Intl.NumberFormat("en-US", { style: "currency", currency, currencyDisplay: "narrowSymbol" }).formatToParts(0);
  return parts.find((part) => part.type === "currency")?.value ?? currency;
}

export type BalanceTone = "owed" | "owe" | "settled";

// Balances always use words, not only color (spec section 9)
export function describeBalance(netCentavos: number, money: Money): { label: string; tone: BalanceTone } {
  if (netCentavos > 0) return { label: `you are owed ${money(netCentavos)}`, tone: "owed" };
  if (netCentavos < 0) return { label: `you owe ${money(-netCentavos)}`, tone: "owe" };
  return { label: "settled up", tone: "settled" };
}

// My running balance with one other member; positive means they owe me
export function describePairwise(balanceCentavos: number, money: Money): { label: string; tone: BalanceTone } {
  if (balanceCentavos > 0) return { label: `owes you ${money(balanceCentavos)}`, tone: "owed" };
  if (balanceCentavos < 0) return { label: `you owe ${money(-balanceCentavos)}`, tone: "owe" };
  return { label: "settled up", tone: "settled" };
}

// Big "Your balance" line on the group screen
export function describeHeadline(netCentavos: number, money: Money): { label: string; tone: BalanceTone } {
  if (netCentavos > 0) return { label: `You are owed ${money(netCentavos)}`, tone: "owed" };
  if (netCentavos < 0) return { label: `You owe ${money(-netCentavos)}`, tone: "owe" };
  return { label: "You’re all settled up", tone: "owed" };
}
