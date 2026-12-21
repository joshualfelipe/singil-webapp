import { describe, expect, it } from "vitest";
import { moneyIn } from "./money";
import {
  centavosToInput,
  parsePesoToCentavos,
  sanitizeAmount,
  type SplitRow,
  splitStatus,
  toParticipants,
} from "./split";

const peso = moneyIn("PHP");

const row = (user_id: string, value = "", included = true): SplitRow => ({ user_id, included, value });

describe("amount parsing", () => {
  it("turns pesos into integer centavos", () => {
    expect(parsePesoToCentavos("1,250.5")).toBe(125050);
    expect(parsePesoToCentavos("0.05")).toBe(5);
    expect(parsePesoToCentavos("12")).toBe(1200);
    expect(parsePesoToCentavos("")).toBeNull();
    expect(parsePesoToCentavos("1.234")).toBeNull();
    expect(parsePesoToCentavos("abc")).toBeNull();
  });

  it("keeps digits and one decimal point only", () => {
    expect(sanitizeAmount("₱1a2,3.4.5")).toBe("123.45");
    expect(centavosToInput(125050)).toBe("1250.50");
  });
});

describe("splitStatus", () => {
  it("equal needs at least one person and a positive total", () => {
    expect(splitStatus("equal", 10000, [row("a"), row("b")], peso)).toEqual({
      valid: true,
      message: "Split equally between 2 people",
    });
    expect(splitStatus("equal", 10000, [row("a", "", false)], peso).valid).toBe(false);
    expect(splitStatus("equal", 0, [row("a")], peso).valid).toBe(false);
  });

  it("exact must add up to the total and shows what is left", () => {
    const short = splitStatus("exact", 10000, [row("a", "30"), row("b", "50")], peso);
    expect(short).toEqual({ valid: false, message: "₱80.00 of ₱100.00 assigned · ₱20.00 left" });

    const over = splitStatus("exact", 10000, [row("a", "70"), row("b", "50")], peso);
    expect(over.message).toBe("₱120.00 of ₱100.00 assigned · ₱20.00 over");

    expect(splitStatus("exact", 10000, [row("a", "40"), row("b", "60")], peso).valid).toBe(true);
  });

  it("percent must reach exactly 100", () => {
    expect(splitStatus("percent", 10000, [row("a", "33.33"), row("b", "66.67")], peso).valid).toBe(true);
    const short = splitStatus("percent", 10000, [row("a", "50"), row("b", "30")], peso);
    expect(short).toEqual({ valid: false, message: "80% of 100% assigned · 20% left" });
  });

  it("shares need a positive weight for everyone included", () => {
    expect(splitStatus("shares", 10000, [row("a", "2"), row("b", "1")], peso)).toEqual({
      valid: true,
      message: "3 shares in total",
    });
    expect(splitStatus("shares", 10000, [row("a", "2"), row("b", "")], peso).valid).toBe(false);
  });

  it("ignores members who are not included", () => {
    expect(splitStatus("exact", 10000, [row("a", "100"), row("b", "50", false)], peso).valid).toBe(true);
  });
});

describe("toParticipants", () => {
  it("sends only included members with the value the API expects", () => {
    const rows = [row("a", "40.50"), row("b", "59.50"), row("c", "9", false)];

    expect(toParticipants("equal", rows)).toEqual([{ user_id: "a" }, { user_id: "b" }]);
    expect(toParticipants("exact", rows)).toEqual([
      { user_id: "a", value: 4050 },
      { user_id: "b", value: 5950 },
    ]);
    expect(toParticipants("percent", [row("a", "25")])).toEqual([{ user_id: "a", value: 25 }]);
    expect(toParticipants("shares", [row("a", "2")])).toEqual([{ user_id: "a", value: 2 }]);
  });
});
