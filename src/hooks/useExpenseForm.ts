import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { components } from "@/api/schema";
import { createExpenseSchema, type ExpenseFormValues } from "@/components/expense/expenseSchema";
import { useMoney } from "@/hooks/useMoney";
import { todayInAppZone } from "@/lib/dates";

type Member = components["schemas"]["MemberResponse"];

function emptyExpense(members: Member[], meId: string): ExpenseFormValues {
  return {
    description: "",
    amount: "",
    paid_by: meId,
    expense_date: todayInAppZone(),
    note: "",
    split_type: "equal",
    rows: members.map((member) => ({ user_id: member.user_id, included: true, value: "" })),
  };
}

// New expenses start as an equal split between everyone, paid by me, dated today in Manila
export function useExpenseForm(members: Member[], meId: string, initial?: ExpenseFormValues) {
  const money = useMoney();
  return useForm<ExpenseFormValues>({
    resolver: zodResolver(createExpenseSchema(money)),
    mode: "onChange",
    defaultValues: initial ?? emptyExpense(members, meId),
  });
}
