import { describe, expect, it } from "vitest";
import { describeExpense, describePayer, type HistoryItem, initials } from "./history";

const ME = "me";
const ANA = { user_id: "ana", name: "Ana Cruz", avatar_url: null };

function expense(overrides: Partial<HistoryItem>): HistoryItem {
  return {
    type: "expense",
    id: "e1",
    description: "Dinner",
    amount_centavos: 640000,
    paid_by: "ana",
    expense_date: "2026-12-12",
    split_type: "equal",
    note: null,
    my_share_centavos: 160000,
    created_at: "2026-12-12T10:00:00Z",
    updated_at: "2026-12-12T10:00:00Z",
    ...overrides,
  };
}

describe("describeExpense", () => {
  it("says I owe my share when someone else paid", () => {
    expect(describeExpense(expense({}), ME)).toEqual({ label: "you owe ₱1,600.00", tone: "owe" });
  });

  it("says what I lent when I paid", () => {
    const paidByMe = expense({ paid_by: ME, my_share_centavos: 160000 });

    expect(describeExpense(paidByMe, ME)).toEqual({ label: "you lent ₱4,800.00", tone: "owed" });
  });

  it("says no one owes me when I paid only for myself", () => {
    const forMyself = expense({ paid_by: ME, my_share_centavos: 640000 });

    expect(describeExpense(forMyself, ME).label).toBe("no one owes you");
  });
});

describe("describePayer", () => {
  it("names the payer, or says You for me", () => {
    expect(describePayer(expense({}), [ANA], ME)).toBe("Ana Cruz paid ₱6,400.00");
    expect(describePayer(expense({ paid_by: ME }), [ANA], ME)).toBe("You paid ₱6,400.00");
  });
});

describe("initials", () => {
  it("uses the first letters of up to two words", () => {
    expect(initials("ana cruz santos")).toBe("AC");
    expect(initials("Leo")).toBe("L");
  });
});
