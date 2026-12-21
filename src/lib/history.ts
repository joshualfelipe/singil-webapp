import type { components } from "@/api/schema";
import type { BalanceTone, Money } from "@/lib/money";

export type ExpenseItem = components["schemas"]["ExpenseHistoryItem"];
export type SettlementItem = components["schemas"]["SettlementHistoryItem"];
export type HistoryItem = ExpenseItem | SettlementItem;
type Member = components["schemas"]["MemberResponse"];

// What the expense means for me, in words: "you lent ₱4,800.00" / "you owe ₱425.00"
export function isExpense(item: HistoryItem): item is ExpenseItem {
  return item.type === "expense";
}

export function describeExpense(item: ExpenseItem, meId: string, money: Money): { label: string; tone: BalanceTone } {
  if (item.paid_by !== meId) return { label: `you owe ${money(item.my_share_centavos)}`, tone: "owe" };

  const lent = item.amount_centavos - item.my_share_centavos;
  if (lent === 0) return { label: "no one owes you", tone: "settled" };
  return { label: `you lent ${money(lent)}`, tone: "owed" };
}

// "Maya paid ₱6,400.00" (or "You paid ..." when I paid)
export function describePayer(item: ExpenseItem, members: Member[], meId: string, money: Money): string {
  const payer = item.paid_by === meId ? "You" : (members.find((m) => m.user_id === item.paid_by)?.name ?? "Someone");
  return `${payer} paid ${money(item.amount_centavos)}`;
}

// Current members first, then people who left but still appear in old items,
// so a name lookup never falls back to "Someone" for a former member
export function withFormerMembers(members: Member[], ...formerLists: (Member[] | undefined)[]): Member[] {
  const people = [...members];
  for (const person of formerLists.flatMap((list) => list ?? [])) {
    if (!people.some((known) => known.user_id === person.user_id)) people.push(person);
  }
  return people;
}

// "You" for me, otherwise the member's name
export function memberName(members: Member[], userId: string, meId: string): string {
  if (userId === meId) return "You";
  return members.find((m) => m.user_id === userId)?.name ?? "Someone";
}

// A recorded payment in words: "You paid Ana", "Ana paid you", with what it means for me
export function describeSettlement(
  item: SettlementItem,
  members: Member[],
  meId: string,
  money: Money,
): { title: string; label: string; tone: BalanceTone } {
  const amount = money(item.amount_centavos);
  if (item.from_user === meId) {
    return { title: `You paid ${memberName(members, item.to_user, meId)}`, label: `you paid ${amount}`, tone: "settled" };
  }
  if (item.to_user === meId) {
    return { title: `${memberName(members, item.from_user, meId)} paid you`, label: `you received ${amount}`, tone: "owed" };
  }
  const title = `${memberName(members, item.from_user, meId)} paid ${memberName(members, item.to_user, meId)}`;
  return { title, label: amount, tone: "settled" };
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}
