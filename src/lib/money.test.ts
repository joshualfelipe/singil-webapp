import { describe, expect, it } from "vitest";
import { describeBalance, describePairwise, formatPeso } from "./money";

describe("formatPeso", () => {
  it("formats centavos as pesos", () => {
    expect(formatPeso(640000)).toBe("₱6,400.00");
    expect(formatPeso(5)).toBe("₱0.05");
  });
});

describe("describeBalance", () => {
  it("says who owes whom in words", () => {
    expect(describeBalance(12550)).toEqual({ label: "you are owed ₱125.50", tone: "owed" });
    expect(describeBalance(-12550)).toEqual({ label: "you owe ₱125.50", tone: "owe" });
    expect(describeBalance(0)).toEqual({ label: "settled up", tone: "settled" });
  });
});

describe("describePairwise", () => {
  it("says who owes whom in words", () => {
    expect(describePairwise(17500)).toEqual({ label: "owes you ₱175.00", tone: "owed" });
    expect(describePairwise(-365000)).toEqual({ label: "you owe ₱3,650.00", tone: "owe" });
    expect(describePairwise(0)).toEqual({ label: "settled up", tone: "settled" });
  });
});
