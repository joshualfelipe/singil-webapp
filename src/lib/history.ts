import type { components } from "@/api/schema";
import { type BalanceTone, formatPeso } from "@/lib/money";

export type ExpenseItem = components["schemas"]["ExpenseHistoryItem"];
export type SettlementItem = components["schemas"]["SettlementHistoryItem"];
export type HistoryItem = ExpenseItem | SettlementItem;
type Member = components["schemas"]["MemberResponse"];

// What the expense means for me, in words: "you lent ₱4,800.00" / "you owe ₱425.00"
export function isExpense(item: HistoryItem): item is ExpenseItem {
  return item.type === "expense";
}

export function describeExpense(item: ExpenseItem, meId: string): { label: string; tone: BalanceTone } {
  if (item.paid_by !== meId) return { label: `you owe ${formatPeso(item.my_share_centavos)}`, tone: "owe" };

  const lent = item.amount_centavos - item.my_share_centavos;
  if (lent === 0) return { label: "no one owes you", tone: "settled" };
  return { label: `you lent ${formatPeso(lent)}`, tone: "owed" };
}

// "Maya paid ₱6,400.00" (or "You paid ..." when I paid)
export function describePayer(item: ExpenseItem, members: Member[], meId: string): string {
  const payer = item.paid_by === meId ? "You" : (members.find((m) => m.user_id === item.paid_by)?.name ?? "Someone");
  return `${payer} paid ${formatPeso(item.amount_centavos)}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}
