import { z } from "zod";
import type { components } from "@/api/schema";
import type { Money } from "@/lib/money";
import { parsePesoToCentavos, splitStatus, toParticipants } from "@/lib/split";

type ExpenseBody = components["schemas"]["ExpenseRequest"];

const MAX_CENTAVOS = 1_000_000_000;

const rowSchema = z.object({ user_id: z.string(), included: z.boolean(), value: z.string() });

// The split message names amounts, so the schema is built for the group's currency
export const createExpenseSchema = (money: Money) =>
  z
    .object({
      description: z.string().trim().min(1, "Enter a description").max(200, "Use 200 characters or fewer"),
      amount: z
        .string()
        .refine((text) => (parsePesoToCentavos(text) ?? 0) > 0, "Enter an amount")
        .refine((text) => (parsePesoToCentavos(text) ?? 0) <= MAX_CENTAVOS, "Amount is too large"),
      paid_by: z.string().min(1, "Choose who paid"),
      expense_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date"),
      note: z.string().max(500, "Use 500 characters or fewer"),
      split_type: z.enum(["equal", "exact", "percent", "shares"]),
      rows: z.array(rowSchema),
    })
    .superRefine((form, ctx) => {
      const status = splitStatus(form.split_type, parsePesoToCentavos(form.amount) ?? 0, form.rows, money);
      if (!status.valid) ctx.addIssue({ code: "custom", path: ["rows"], message: status.message });
    });

export type ExpenseFormValues = z.infer<ReturnType<typeof createExpenseSchema>>;

export function toExpenseRequest(values: ExpenseFormValues): ExpenseBody {
  return {
    description: values.description.trim(),
    amount_centavos: parsePesoToCentavos(values.amount) ?? 0,
    paid_by: values.paid_by,
    expense_date: values.expense_date,
    split_type: values.split_type,
    participants: toParticipants(values.split_type, values.rows),
    note: values.note.trim() || null,
  };
}
