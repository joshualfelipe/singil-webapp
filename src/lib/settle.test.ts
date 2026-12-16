import { describe, expect, it } from "vitest";
import { amountError, balanceWith, creditors, owedTo } from "./settle";

const balances = [
  { user_id: "ana", balance_centavos: 17500 },
  { user_id: "rui", balance_centavos: -365000 },
  { user_id: "lea", balance_centavos: -5000 },
];
const members = ["ana", "rui", "lea", "zed"].map((id) => ({ user_id: id, name: id, avatar_url: null }));

describe("settle helpers", () => {
  it("reads my balance with one person, zero when absent", () => {
    expect(balanceWith(balances, "ana")).toBe(17500);
    expect(balanceWith(balances, "zed")).toBe(0);
  });

  it("measures only what I owe, never negative", () => {
    expect(owedTo(balances, "rui")).toBe(365000);
    expect(owedTo(balances, "ana")).toBe(0);
  });

  it("lists only people I owe, the biggest debt first", () => {
    expect(creditors(members, balances).map((c) => [c.member.user_id, c.owed])).toEqual([
      ["rui", 365000],
      ["lea", 5000],
    ]);
  });

  it("rejects an amount above what is owed", () => {
    expect(amountError(365001, 365000)).toBe("That is more than you owe.");
    expect(amountError(365000, 365000)).toBeNull();
    expect(amountError(null, 365000)).toBeNull();
  });
});
