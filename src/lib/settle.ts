import type { components } from "@/api/schema";
import { formatPeso } from "@/lib/money";

type Balances = components["schemas"]["PairwiseBalance"][];
type Suggested = components["schemas"]["SuggestedPayment"][];

// "paid": I pay them; "received": they pay me
export type Direction = "paid" | "received";

// My running balance with one person; positive means they owe me
export function balanceWith(balances: Balances, userId: string): number {
  return balances.find((b) => b.user_id === userId)?.balance_centavos ?? 0;
}

export function directionFromBalance(balance: number): Direction {
  return balance > 0 ? "received" : "paid";
}

// What is actually owed in the chosen direction (never negative)
export function owedInDirection(direction: Direction, balance: number): number {
  return Math.max(0, direction === "received" ? balance : -balance);
}

export function suggestionFor(suggested: Suggested, meId: string, otherId: string) {
  const payment = suggested.find(
    (p) => (p.from_user === meId && p.to_user === otherId) || (p.from_user === otherId && p.to_user === meId),
  );
  if (!payment) return null;
  return { direction: (payment.from_user === meId ? "paid" : "received") as Direction, amount: payment.amount_centavos };
}

export function paymentParties(direction: Direction, meId: string, otherId: string) {
  return direction === "paid" ? { from_user: meId, to_user: otherId } : { from_user: otherId, to_user: meId };
}

// Soft warning (never a block): the amount is more than what is currently owed
export function overpayWarning(direction: Direction, balance: number, amount: number, name: string): string | null {
  const owed = owedInDirection(direction, balance);
  if (amount <= owed) return null;
  if (direction === "paid") {
    return owed === 0 ? `You don’t owe ${name} anything right now.` : `You only owe ${name} ${formatPeso(owed)}.`;
  }
  return owed === 0 ? `${name} doesn’t owe you anything right now.` : `${name} only owes you ${formatPeso(owed)}.`;
}

export type AmountMode = "all" | "suggested" | "custom";
export type Suggestion = { direction: Direction; amount: number };

type SelectionInput = {
  chosen: AmountMode;
  suggestion: Suggestion | null;
  balance: number;
  customDirection: Direction;
  customAmount: number | null;
};

// "all" settles the whole balance with this person; the server picks the direction from its sign
export function allSuggestion(balance: number): Suggestion | null {
  if (balance === 0) return null;
  return { direction: directionFromBalance(balance), amount: Math.abs(balance) };
}

// The first mode that is available: what was chosen, else all, else custom
export function resolveMode(chosen: AmountMode, suggestion: Suggestion | null, balance: number): AmountMode {
  if (chosen === "suggested" && suggestion) return "suggested";
  if (chosen !== "custom" && balance !== 0) return "all";
  return "custom";
}

// What will be recorded: the mode in effect, its direction and its amount (null until valid)
export function resolveSelection({ chosen, suggestion, balance, customDirection, customAmount }: SelectionInput) {
  const mode = resolveMode(chosen, suggestion, balance);
  if (mode === "suggested" && suggestion) return { mode, ...suggestion };
  if (mode === "all") return { mode, ...allSuggestion(balance)! };
  return { mode, direction: customDirection, amount: customAmount };
}

// The mode to start in: the suggested payment, else settle all, else custom
export function defaultMode(suggestion: Suggestion | null, balance: number): AmountMode {
  if (suggestion) return "suggested";
  return balance !== 0 ? "all" : "custom";
}
