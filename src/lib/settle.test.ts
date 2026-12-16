import { describe, expect, it } from "vitest";
import {
  allSuggestion,
  balanceWith,
  defaultMode,
  directionFromBalance,
  overpayWarning,
  owedInDirection,
  paymentParties,
  resolveSelection,
  suggestionFor,
} from "./settle";

const ME = "me";
const ANA = "ana";

describe("settle helpers", () => {
  it("reads my balance with one person, zero when absent", () => {
    expect(balanceWith([{ user_id: ANA, balance_centavos: 17500 }], ANA)).toBe(17500);
    expect(balanceWith([], ANA)).toBe(0);
  });

  it("defaults the direction from who owes whom", () => {
    expect(directionFromBalance(17500)).toBe("received");
    expect(directionFromBalance(-17500)).toBe("paid");
    expect(directionFromBalance(0)).toBe("paid");
  });

  it("measures what is owed in the chosen direction", () => {
    expect(owedInDirection("received", 17500)).toBe(17500);
    expect(owedInDirection("paid", 17500)).toBe(0);
    expect(owedInDirection("paid", -365000)).toBe(365000);
  });

  it("finds the suggested payment with a person in either direction", () => {
    const suggested = [{ from_user: ME, to_user: ANA, amount_centavos: 50000 }];

    expect(suggestionFor(suggested, ME, ANA)).toEqual({ direction: "paid", amount: 50000 });
    expect(suggestionFor([{ from_user: ANA, to_user: ME, amount_centavos: 900 }], ME, ANA)).toEqual({
      direction: "received",
      amount: 900,
    });
    expect(suggestionFor(suggested, ME, "rui")).toBeNull();
  });

  it("maps a direction to from_user and to_user", () => {
    expect(paymentParties("paid", ME, ANA)).toEqual({ from_user: ME, to_user: ANA });
    expect(paymentParties("received", ME, ANA)).toEqual({ from_user: ANA, to_user: ME });
  });

  it("warns, without blocking, when the amount is more than owed", () => {
    expect(overpayWarning("paid", -10000, 10000, "Ana")).toBeNull();
    expect(overpayWarning("paid", -10000, 15000, "Ana")).toBe("You only owe Ana ₱100.00.");
    expect(overpayWarning("paid", 5000, 100, "Ana")).toBe("You don’t owe Ana anything right now.");
    expect(overpayWarning("received", 10000, 20000, "Ana")).toBe("Ana only owes you ₱100.00.");
    expect(overpayWarning("received", 0, 100, "Ana")).toBe("Ana doesn’t owe you anything right now.");
  });
});

describe("settle-all selection", () => {
  const suggestion = { direction: "paid" as const, amount: 50000 };
  const base = { suggestion, balance: -365000, customDirection: "paid" as const, customAmount: null };

  it("settle all is the whole balance, direction from its sign", () => {
    expect(allSuggestion(-365000)).toEqual({ direction: "paid", amount: 365000 });
    expect(allSuggestion(17500)).toEqual({ direction: "received", amount: 17500 });
    expect(allSuggestion(0)).toBeNull();
  });

  it("uses what was chosen when it is available", () => {
    expect(resolveSelection({ ...base, chosen: "suggested" })).toEqual({ mode: "suggested", direction: "paid", amount: 50000 });
    expect(resolveSelection({ ...base, chosen: "all" })).toEqual({ mode: "all", direction: "paid", amount: 365000 });
    expect(resolveSelection({ ...base, chosen: "custom", customAmount: 100 })).toEqual({
      mode: "custom",
      direction: "paid",
      amount: 100,
    });
  });

  it("falls back to settle all, then custom, when a choice is unavailable", () => {
    expect(resolveSelection({ ...base, chosen: "suggested", suggestion: null }).mode).toBe("all");
    expect(resolveSelection({ ...base, chosen: "all", balance: 0, suggestion: null }).mode).toBe("custom");
  });

  it("starts on the suggested payment, else settle all, else custom", () => {
    expect(defaultMode(suggestion, -1)).toBe("suggested");
    expect(defaultMode(null, -1)).toBe("all");
    expect(defaultMode(null, 0)).toBe("custom");
  });
});
