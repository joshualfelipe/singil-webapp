import { describe, expect, it } from "vitest";
import { describeBalance, describeHeadline, describePairwise, moneyIn } from "./money";

const peso = moneyIn("PHP");

describe("moneyIn", () => {
  it("formats centavos in the currency, always with two decimals", () => {
    expect(peso(640000)).toBe("₱6,400.00");
    expect(peso(5)).toBe("₱0.05");
    expect(moneyIn("USD")(123456)).toBe("$1,234.56");
    expect(moneyIn("JPY")(1050)).toBe("¥10.50");
  });
});

describe("describeBalance", () => {
  it("says who owes whom in words", () => {
    expect(describeBalance(12550, peso)).toEqual({ label: "you are owed ₱125.50", tone: "owed" });
    expect(describeBalance(-12550, peso)).toEqual({ label: "you owe ₱125.50", tone: "owe" });
    expect(describeBalance(0, peso)).toEqual({ label: "settled up", tone: "settled" });
  });
});

describe("describePairwise", () => {
  it("says who owes whom in words", () => {
    expect(describePairwise(17500, peso)).toEqual({ label: "owes you ₱175.00", tone: "owed" });
    expect(describePairwise(-365000, peso)).toEqual({ label: "you owe ₱3,650.00", tone: "owe" });
    expect(describePairwise(0, peso)).toEqual({ label: "settled up", tone: "settled" });
  });
});

describe("describeHeadline", () => {
  it("words the big balance line", () => {
    expect(describeHeadline(187500, peso).label).toBe("You are owed ₱1,875.00");
    expect(describeHeadline(-187500, peso)).toEqual({ label: "You owe ₱1,875.00", tone: "owe" });
    expect(describeHeadline(0, peso).label).toBe("You’re all settled up");
  });
});
