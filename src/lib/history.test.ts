import { describe, expect, it } from "vitest";
import { moneyIn } from "./money";
import {
  describeExpense,
  describePayer,
  describeSettlement,
  type ExpenseItem,
  initials,
  memberName,
  type SettlementItem,
  withFormerMembers,
} from "./history";

const peso = moneyIn("PHP");

const ME = "me";
const ANA = { user_id: "ana", name: "Ana Cruz", avatar_url: null };

function expense(overrides: Partial<ExpenseItem>): ExpenseItem {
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
    expect(describeExpense(expense({}), ME, peso)).toEqual({ label: "you owe ₱1,600.00", tone: "owe" });
  });

  it("says what I lent when I paid", () => {
    const paidByMe = expense({ paid_by: ME, my_share_centavos: 160000 });

    expect(describeExpense(paidByMe, ME, peso)).toEqual({ label: "you lent ₱4,800.00", tone: "owed" });
  });

  it("says no one owes me when I paid only for myself", () => {
    const forMyself = expense({ paid_by: ME, my_share_centavos: 640000 });

    expect(describeExpense(forMyself, ME, peso).label).toBe("no one owes you");
  });
});

describe("describePayer", () => {
  it("names the payer, or says You for me", () => {
    expect(describePayer(expense({}), [ANA], ME, peso)).toBe("Ana Cruz paid ₱6,400.00");
    expect(describePayer(expense({ paid_by: ME }), [ANA], ME, peso)).toBe("You paid ₱6,400.00");
  });
});

describe("initials", () => {
  it("uses the first letters of up to two words", () => {
    expect(initials("ana cruz santos")).toBe("AC");
    expect(initials("Leo")).toBe("L");
  });
});

function payment(overrides: Partial<SettlementItem>): SettlementItem {
  return {
    type: "settlement",
    id: "s1",
    from_user: ME,
    to_user: "ana",
    amount_centavos: 50000,
    settled_on: "2026-12-14",
    created_by: ME,
    created_at: "2026-12-14T10:00:00Z",
    ...overrides,
  };
}

describe("describeSettlement", () => {
  it("words a payment I made", () => {
    expect(describeSettlement(payment({}), [ANA], ME, peso)).toEqual({
      title: "You paid Ana Cruz",
      label: "you paid ₱500.00",
      tone: "settled",
    });
  });

  it("words a payment I received", () => {
    const received = payment({ from_user: "ana", to_user: ME });

    expect(describeSettlement(received, [ANA], ME, peso)).toEqual({
      title: "Ana Cruz paid you",
      label: "you received ₱500.00",
      tone: "owed",
    });
  });
});

describe("withFormerMembers", () => {
  const BEN = { user_id: "ben", name: "Ben Lim", avatar_url: null };

  it("lets a name lookup find someone who left", () => {
    const people = withFormerMembers([ANA], [BEN]);

    expect(memberName(people, "ben", ME)).toBe("Ben Lim");
  });

  it("falls back to Someone without the former members", () => {
    expect(memberName([ANA], "ben", ME)).toBe("Someone");
  });

  it("keeps current members first and never lists a person twice", () => {
    const people = withFormerMembers([ANA], [BEN], [BEN, { ...ANA, name: "Old Ana" }]);

    expect(people.map((person) => person.name)).toEqual(["Ana Cruz", "Ben Lim"]);
  });
});
