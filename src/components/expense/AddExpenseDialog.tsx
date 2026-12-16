import { toast } from "sonner";
import type { components } from "@/api/schema";
import { ExpenseForm } from "@/components/expense/ExpenseForm";
import { toExpenseRequest } from "@/components/expense/expenseSchema";
import { ResponsiveDialog } from "@/components/ResponsiveDialog";
import { Button } from "@/components/ui/button";
import { saveErrorMessage } from "@/api/errors";
import { useCreateExpense } from "@/hooks/useCreateExpense";
import { useExpenseForm } from "@/hooks/useExpenseForm";
import { useOnline } from "@/hooks/useOnline";
import { useModalParam } from "@/hooks/useModalParam";

type Member = components["schemas"]["MemberResponse"];
type Props = { groupId: string; members: Member[]; meId: string };

const FORM_ID = "add-expense-form";

function OpenAddExpenseDialog({ groupId, members, meId, onClose }: Props & { onClose: () => void }) {
  const form = useExpenseForm(members, meId);
  const createExpense = useCreateExpense(groupId);
  const online = useOnline();
  const { isValid, isDirty } = form.formState;

  return (
    <ResponsiveDialog
      open
      onClose={onClose}
      title="Add expense"
      maxWidth={880}
      dirty={isDirty}
      footer={
        <Button type="submit" form={FORM_ID} loading={createExpense.isPending} className="h-12 w-full min-[900px]:w-auto min-[900px]:px-8" disabled={!isValid || createExpense.isPending || !online}>
          Save expense
        </Button>
      }
    >
      <ExpenseForm
        formId={FORM_ID}
        form={form}
        members={members}
        meId={meId}
        error={createExpense.error ? saveErrorMessage(createExpense.error) : undefined}
        onSubmit={(values) =>
          createExpense.mutate(toExpenseRequest(values), {
            onSuccess: () => {
              toast.success("Expense added");
              onClose();
            },
          })
        }
      />
    </ResponsiveDialog>
  );
}

export function AddExpenseDialog(props: Props) {
  const { modal, close } = useModalParam();

  // Mounted only while open, so the form starts fresh every time
  return modal === "add-expense" ? <OpenAddExpenseDialog {...props} onClose={close} /> : null;
}
