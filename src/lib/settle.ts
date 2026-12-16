import type { components } from "@/api/schema";

type Members = components["schemas"]["MemberResponse"][];
type Balances = components["schemas"]["PairwiseBalance"][];

// "paid": I pay them; "received": they pay me
export type Direction = "paid" | "received";

// My running balance with one person; positive means they owe me
export function balanceWith(balances: Balances, userId: string): number {
  return balances.find((b) => b.user_id === userId)?.balance_centavos ?? 0;
}

// The people I have an open balance with (either way), the biggest first
export function openBalances(members: Members, balances: Balances) {
  return members
    .map((member) => {
      const balance = balanceWith(balances, member.user_id);
      return { member, owed: Math.abs(balance), direction: (balance > 0 ? "received" : "paid") as Direction };
    })
    .filter(({ owed }) => owed > 0)
    .sort((a, b) => b.owed - a.owed);
}

export function paymentParties(direction: Direction, meId: string, otherId: string) {
  return direction === "paid" ? { from_user: meId, to_user: otherId } : { from_user: otherId, to_user: meId };
}

// A valid payment is more than 0 and no more than what is open
export function amountError(amount: number | null, owed: number): string | null {
  if (amount === null || amount <= 0) return null;
  return amount > owed ? "That is more than the open balance." : null;
}
