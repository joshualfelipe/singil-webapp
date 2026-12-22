import type { components } from "@/api/schema";
import { PaymentDialog } from "@/components/group/PaymentDialog";
import { useModalParam } from "@/hooks/useModalParam";
import { type HistoryItem, isExpense } from "@/lib/history";

type Members = components["schemas"]["MemberResponse"][];

// Opens the undo dialog for the payment named in the URL (?modal=payment&payment=<id>)
export function PaymentModal({ items, members, meId }: { items: HistoryItem[]; members: Members; meId: string }) {
  const { modal, paymentId, close } = useModalParam();
  const payment = modal === "payment" ? items.find((item) => item.id === paymentId) : undefined;

  if (!payment || isExpense(payment)) return null;
  return <PaymentDialog item={payment} members={members} meId={meId} onClose={close} />;
}
