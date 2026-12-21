import { describe, expect, it } from "vitest";
import { moneyIn } from "@/lib/money";
import { createExpenseSchema, type ExpenseFormValues, toExpenseRequest } from "./expenseSchema";

const expenseSchema = createExpenseSchema(moneyIn("PHP"));

const valid: ExpenseFormValues = {
  description: "  Seafood dinner ",
  amount: "6400.00",
  paid_by: "me",
  expense_date: "2026-12-12",
  note: "  ",
  split_type: "equal",
  rows: [
    { user_id: "me", included: true, value: "" },
    { user_id: "ana", included: true, value: "" },
  ],
};

describe("expenseSchema", () => {
  it("accepts a complete equal split", () => {
    expect(expenseSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects a missing description, a zero amount and an empty split", () => {
    const bad = { ...valid, description: " ", amount: "0", rows: valid.rows.map((r) => ({ ...r, included: false })) };
    const fields = expenseSchema.safeParse(bad).error?.issues.map((issue) => issue.path[0]);

    expect(fields).toEqual(expect.arrayContaining(["description", "amount", "rows"]));
  });

  it("rejects a note over 500 characters", () => {
    expect(expenseSchema.safeParse({ ...valid, note: "x".repeat(501) }).success).toBe(false);
  });
});

describe("toExpenseRequest", () => {
  it("sends integer centavos, trimmed text and only included people", () => {
    expect(toExpenseRequest(valid)).toEqual({
      description: "Seafood dinner",
      amount_centavos: 640000,
      paid_by: "me",
      expense_date: "2026-12-12",
      split_type: "equal",
      participants: [{ user_id: "me" }, { user_id: "ana" }],
      note: null,
    });
  });
});
