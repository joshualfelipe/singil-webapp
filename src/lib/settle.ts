import type { components } from "@/api/schema";
type Members = components["schemas"]["MemberResponse"][];
type Balances = components["schemas"]["PairwiseBalance"][];

// My running balance with one person; positive means they owe me
export function balanceWith(balances: Balances, userId: string): number {
  return balances.find((b) => b.user_id === userId)?.balance_centavos ?? 0;
}

// What I owe one person (never negative)
export function owedTo(balances: Balances, userId: string): number {
  return Math.max(0, -balanceWith(balances, userId));
}

// The people I owe money to, the biggest debt first
export function creditors(members: Members, balances: Balances) {
  return members
    .map((member) => ({ member, owed: owedTo(balances, member.user_id) }))
    .filter(({ owed }) => owed > 0)
    .sort((a, b) => b.owed - a.owed);
}

// A valid payment is more than 0 and no more than what is owed
export function amountError(amount: number | null, owed: number): string | null {
  if (amount === null || amount <= 0) return null;
  return amount > owed ? "That is more than you owe." : null;
}
