import { describe, expect, it } from "vitest";
import type { components } from "@/api/schema";
import { expenseToFormValues } from "./expenseToForm";

type Expense = components["schemas"]["ExpenseResponse"];

const members = [
  { user_id: "me", name: "Maya", avatar_url: null },
  { user_id: "ana", name: "Ana", avatar_url: null },
  { user_id: "rui", name: "Rui", avatar_url: null },
];

function expense(overrides: Partial<Expense>): Expense {
  return {
    id: "e1",
    group_id: "g1",
    description: "Dinner",
    amount_centavos: 100000,
    paid_by: "me",
    expense_date: "2026-12-12",
    split_type: "equal",
    note: null,
    created_by: "me",
    created_at: "2026-12-12T10:00:00+00:00",
    updated_at: "2026-12-12T10:00:00+00:00",
    splits: [
      { user_id: "me", share_centavos: 50000 },
      { user_id: "ana", share_centavos: 50000 },
    ],
    ...overrides,
  };
}

describe("expenseToFormValues", () => {
  it("reopens an equal split with the people who were in it", () => {
    const values = expenseToFormValues(expense({}), members);

    expect(values.split_type).toBe("equal");
    expect(values.amount).toBe("1000.00");
    expect(values.note).toBe("");
    expect(values.rows.map((row) => row.included)).toEqual([true, true, false]);
  });

  it("reopens percent and shares expenses as exact amounts", () => {
    const values = expenseToFormValues(
      expense({ split_type: "percent", splits: [{ user_id: "me", share_centavos: 30000 }, { user_id: "rui", share_centavos: 70000 }] }),
      members,
    );

    expect(values.split_type).toBe("exact");
    expect(values.rows).toEqual([
      { user_id: "me", included: true, value: "300.00" },
      { user_id: "ana", included: false, value: "" },
      { user_id: "rui", included: true, value: "700.00" },
    ]);
  });
});
