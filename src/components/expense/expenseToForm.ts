import type { components } from "@/api/schema";
import type { ExpenseFormValues } from "@/components/expense/expenseSchema";
import { centavosToInput } from "@/lib/split";

type Expense = components["schemas"]["ExpenseResponse"];
type Member = components["schemas"]["MemberResponse"];

// Only exact shares are stored, so percent and shares expenses reopen as exact amounts
export function expenseToFormValues(expense: Expense, members: Member[]): ExpenseFormValues {
  const shares = new Map(expense.splits.map((split) => [split.user_id, split.share_centavos]));
  const splitType = expense.split_type === "equal" ? "equal" : "exact";

  return {
    description: expense.description,
    amount: centavosToInput(expense.amount_centavos),
    paid_by: expense.paid_by,
    expense_date: expense.expense_date,
    note: expense.note ?? "",
    split_type: splitType,
    rows: members.map((member) => {
      const share = shares.get(member.user_id);
      const value = splitType === "exact" && share !== undefined ? centavosToInput(share) : "";
      return { user_id: member.user_id, included: share !== undefined, value };
    }),
  };
}
