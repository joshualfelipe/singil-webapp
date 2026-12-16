import { describe, expect, it } from "vitest";
import { amountError, balanceWith, openBalances, paymentParties } from "./settle";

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

  it("lists people with an open balance either way, the biggest first", () => {
    expect(openBalances(members, balances).map((c) => [c.member.user_id, c.owed, c.direction])).toEqual([
      ["rui", 365000, "paid"],
      ["ana", 17500, "received"],
      ["lea", 5000, "paid"],
    ]);
  });

  it("maps a direction to from_user and to_user", () => {
    expect(paymentParties("paid", "me", "ana")).toEqual({ from_user: "me", to_user: "ana" });
    expect(paymentParties("received", "me", "ana")).toEqual({ from_user: "ana", to_user: "me" });
  });

  it("rejects an amount above the open balance", () => {
    expect(amountError(365001, 365000)).toBe("That is more than the open balance.");
    expect(amountError(365000, 365000)).toBeNull();
    expect(amountError(null, 365000)).toBeNull();
  });
});
