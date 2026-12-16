import { toast } from "sonner";
import { loadErrorMessage, saveErrorMessage } from "@/api/errors";
import type { components } from "@/api/schema";
import { ExpenseForm } from "@/components/expense/ExpenseForm";
import { toExpenseRequest } from "@/components/expense/expenseSchema";
import { expenseToFormValues } from "@/components/expense/expenseToForm";
import { ErrorCard } from "@/components/ErrorCard";
import { ResponsiveDialog } from "@/components/ResponsiveDialog";
import { Button } from "@/components/ui/button";
import { useExpense } from "@/hooks/useExpense";
import { useExpenseForm } from "@/hooks/useExpenseForm";
import { useModalParam } from "@/hooks/useModalParam";
import { useOnline } from "@/hooks/useOnline";
import { useUpdateExpense } from "@/hooks/useUpdateExpense";
import { timeAgo } from "@/lib/dates";

type Member = components["schemas"]["MemberResponse"];
type Expense = components["schemas"]["ExpenseResponse"];
type Props = { members: Member[]; meId: string };

const FORM_ID = "edit-expense-form";

type LoadedProps = Props & { expense: Expense; onClose: () => void; onDelete: () => void; onReload: () => void };

function EditExpenseForm({ expense, members, meId, onClose, onDelete, onReload }: LoadedProps) {
  const form = useExpenseForm(members, meId, expenseToFormValues(expense, members));
  const updateExpense = useUpdateExpense(expense.id, expense.updated_at);
  const online = useOnline();
  const { isValid, isDirty } = form.formState;
  const failed = updateExpense.error;
  const conflict = failed && saveErrorMessage(failed).startsWith("Someone just changed");

  return (
    <ResponsiveDialog
      open
      onClose={onClose}
      title="Edit expense"
      maxWidth={880}
      dirty={isDirty}
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <Button type="button" variant="destructive" className="h-12 px-5" disabled={!online} onClick={onDelete}>
            Delete
          </Button>
          <Button type="submit" form={FORM_ID} loading={updateExpense.isPending} className="h-12 px-8" disabled={!isValid || !isDirty || updateExpense.isPending || !online}>
            Save changes
          </Button>
        </div>
      }
    >
      <p className="mb-4 text-sm text-muted-foreground">Last edited {timeAgo(expense.updated_at)}</p>
      <ExpenseForm
        formId={FORM_ID}
        form={form}
        members={members}
        meId={meId}
        error={failed ? saveErrorMessage(failed) : undefined}
        onSubmit={(values) =>
          updateExpense.mutate(toExpenseRequest(values), {
            onSuccess: () => {
              toast.success("Expense updated");
              onClose();
            },
          })
        }
      />
      {conflict && (
        <Button type="button" variant="outline" className="mt-3 h-11" onClick={onReload}>
          Reload latest
        </Button>
      )}
    </ResponsiveDialog>
  );
}

function OpenEditExpenseDialog({ expenseId, members, meId }: Props & { expenseId: string }) {
  const { close, open } = useModalParam();
  const expense = useExpense(expenseId);

  if (expense.data) {
    // Keyed by updated_at so "Reload latest" rebuilds the form from the fresh expense
    return (
      <EditExpenseForm
        key={expense.data.updated_at}
        expense={expense.data}
        members={members}
        meId={meId}
        onClose={close}
        onDelete={() => open("delete", { expense: expenseId })}
        onReload={() => expense.refetch()}
      />
    );
  }

  return (
    <ResponsiveDialog open onClose={close} title="Edit expense" maxWidth={880}>
      {expense.isError ? (
        <ErrorCard onRetry={() => expense.refetch()} message={loadErrorMessage(expense.error)} />
      ) : (
        <div aria-busy="true" aria-label="Loading expense" className="h-48 animate-pulse rounded-card bg-muted" />
      )}
    </ResponsiveDialog>
  );
}

export function EditExpenseDialog(props: Props) {
  const { modal, expenseId } = useModalParam();

  return modal === "edit-expense" && expenseId ? <OpenEditExpenseDialog {...props} expenseId={expenseId} /> : null;
}
