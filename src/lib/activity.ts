import type { components } from "@/api/schema";
import { formatDate } from "@/lib/dates";
import { memberName } from "@/lib/history";
import type { Money } from "@/lib/money";

type Entry = components["schemas"]["ActivityEntry"];
type Member = components["schemas"]["MemberResponse"];
type Payload = Record<string, unknown> | null;

// "Ana added ..." (the actor is "You" when it is me)
function quote(value: unknown): string {
  return `“${String(value ?? "")}”`;
}

function amount(payload: Payload, money: Money): string {
  return money(Number(payload?.amount_centavos ?? 0));
}

type Field = { key: string; label: string; show: (value: unknown, members: Member[], meId: string) => string };

const expenseFields = (money: Money): Field[] => [
  { key: "description", label: "Description", show: (v) => quote(v) },
  { key: "amount_centavos", label: "Amount", show: (v) => money(Number(v)) },
  { key: "expense_date", label: "Date", show: (v) => formatDate(String(v)) },
  { key: "paid_by", label: "Paid by", show: (v, members, meId) => memberName(members, String(v), meId) },
  { key: "note", label: "Note", show: (v) => (v ? quote(v) : "none") },
];

// "Amount: ₱640.00 → ₱700.00" for every field that changed between before and after
export function changedFields(before: Payload, after: Payload, members: Member[], meId: string, money: Money): string[] {
  return expenseFields(money).filter((field) => before?.[field.key] !== after?.[field.key]).map((field) => {
    const from = field.show(before?.[field.key], members, meId);
    const to = field.show(after?.[field.key], members, meId);
    return `${field.label}: ${from} → ${to}`;
  });
}

function settlementText(payload: Payload, members: Member[], meId: string, money: Money): string {
  const from = memberName(members, String(payload?.from_user), meId);
  const to = memberName(members, String(payload?.to_user), meId);
  return `${from} paid ${to === "You" ? "you" : to} ${amount(payload, money)}`;
}

// One audit-log entry in words, with before → after lines for edits (spec 9 Activity)
export function describeActivity(
  entry: Entry,
  members: Member[],
  meId: string,
  money: Money,
): { text: string; lines: string[] } {
  const actor = memberName(members, entry.actor, meId);
  const { before, after } = entry;

  switch (entry.action) {
    case "expense.created":
      return { text: `${actor} added ${quote(after?.description)} (${amount(after, money)})`, lines: [] };
    case "expense.updated":
      return {
        text: `${actor} edited ${quote(after?.description ?? before?.description)}`,
        lines: changedFields(before, after, members, meId, money),
      };
    case "expense.deleted":
      return { text: `${actor} deleted ${quote(before?.description)}`, lines: [] };
    case "expense.restored":
      return { text: `${actor} restored ${quote(after?.description ?? before?.description)}`, lines: [] };
    case "settlement.created":
      return { text: `${actor} recorded a payment: ${settlementText(after, members, meId, money)}`, lines: [] };
    case "settlement.deleted":
      return { text: `${actor} undid a payment: ${settlementText(before, members, meId, money)}`, lines: [] };
    case "member.added":
      if (after?.user_id === entry.actor) return { text: `${actor} joined the group`, lines: [] };
      return { text: `${actor} added ${String(after?.name ?? "a member")} to the group`, lines: [] };
    case "member.removed":
      return { text: `${actor} removed ${String(before?.name ?? "a member")} from the group`, lines: [] };
    case "group.renamed":
      return { text: `${actor} renamed the group ${quote(before?.name)} → ${quote(after?.name)}`, lines: [] };
    case "group.currency_changed":
      return { text: `${actor} changed the currency ${String(before?.currency)} → ${String(after?.currency)}`, lines: [] };
    case "group.owner_changed":
      return { text: `${actor} made ${String(after?.name ?? "someone")} the group owner`, lines: [] };
    default:
      return { text: `${actor} made a change`, lines: [] };
  }
}
