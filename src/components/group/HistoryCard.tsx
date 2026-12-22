import type { components } from "@/api/schema";
import { Card, Row } from "@/components/group/Card";
import { Pager } from "@/components/group/Pager";
import { PaymentModal } from "@/components/group/PaymentModal";
import { SettleExpenseDialog } from "@/components/group/SettleExpenseDialog";
import { Button } from "@/components/ui/button";
import { useMoney } from "@/hooks/useMoney";
import { usePager } from "@/hooks/usePager";
import { useModalParam } from "@/hooks/useModalParam";
import { formatDate } from "@/lib/dates";
import {
  describeExpense,
  describePayer,
  describeSettlement,
  type ExpenseItem,
  type HistoryItem,
  isExpense,
  type SettlementItem,
} from "@/lib/history";
import { TONE_CLASS } from "@/lib/tone";

type Members = components["schemas"]["MemberResponse"][];

type ExpenseRowProps = {
  item: ExpenseItem;
  members: Members;
  meId: string;
  settled: boolean;
  onSelect?: () => void;
  onSettle?: () => void;
};

function SettledBadge() {
  return <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">Settled</span>;
}

function ExpenseRow({ item, members, meId, settled, onSelect, onSettle }: ExpenseRowProps) {
  const money = useMoney();
  const effect = describeExpense(item, meId, money);

  return (
    <Row striped onSelect={onSelect}>
      <div className="min-w-0">
        <p className="font-semibold">{item.description}</p>
        <p className="text-sm text-muted-foreground">
          {formatDate(item.expense_date)} · {describePayer(item, members, meId, money)}
        </p>
        {item.note && <p className="truncate text-sm italic text-muted-foreground">“{item.note}”</p>}
      </div>
      <div className="flex flex-col items-end gap-2 py-1">
        <p className={`whitespace-nowrap text-right text-sm font-semibold ${TONE_CLASS[effect.tone]}`}>
          {effect.label}
        </p>
        {settled && <SettledBadge />}
        {onSettle && (
          <Button
            variant="outline"
            className="h-9 px-4 text-sm"
            onClick={(event) => {
              event.stopPropagation();
              onSettle();
            }}
            onKeyDown={(event) => event.stopPropagation()}
          >
            Settle
          </Button>
        )}
      </div>
    </Row>
  );
}

type SettlementRowProps = { item: SettlementItem; members: Members; meId: string; settled: boolean; onSelect?: () => void };

function SettlementRow({ item, members, meId, settled, onSelect }: SettlementRowProps) {
  const payment = describeSettlement(item, members, meId, useMoney());

  return (
    <Row striped onSelect={onSelect}>
      <div className="min-w-0">
        <p className="font-semibold">Payment</p>
        <p className="text-sm text-muted-foreground">
          {formatDate(item.settled_on)} · {payment.title}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <p className={`whitespace-nowrap text-right text-sm font-semibold ${TONE_CLASS[payment.tone]}`}>
          {payment.label}
        </p>
        {settled && <SettledBadge />}
      </div>
    </Row>
  );
}

type RowsProps = {
  items: HistoryItem[];
  members: Members;
  meId: string;
  // Active History: expenses open the edit modal. Omit for read-only rows
  onSelect?: (expenseId: string) => void;
  // Payments open a dialog where they can be undone
  onSelectPayment?: (settlementId: string) => void;
  // Active History: expenses I still owe on get a Settle button that pays my share
  onSettleExpense?: (expenseId: string) => void;
  // Settled history: rows carry a "Settled" badge
  settled?: boolean;
};

// Only an expense someone else paid, where I have a share, can be settled by me
function owesOn(item: ExpenseItem, meId: string) {
  return item.paid_by !== meId && item.my_share_centavos > 0;
}

// Expenses open the edit modal and payments the undo dialog, in History and in Settled history
export function HistoryRows({ items, members, meId, onSelect, onSelectPayment, onSettleExpense, settled = false }: RowsProps) {
  return items.map((item) =>
    isExpense(item) ? (
      <ExpenseRow
        key={item.id}
        item={item}
        members={members}
        meId={meId}
        settled={settled}
        onSelect={onSelect && (() => onSelect(item.id))}
        onSettle={onSettleExpense && owesOn(item, meId) ? () => onSettleExpense(item.id) : undefined}
      />
    ) : (
      <SettlementRow
        key={item.id}
        item={item}
        members={members}
        meId={meId}
        settled={settled}
        onSelect={onSelectPayment && (() => onSelectPayment(item.id))}
      />
    ),
  );
}

type Props = RowsProps & {
  groupId: string;
  className?: string;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore: () => unknown;
};

export function HistoryCard({ groupId, className, hasMore = false, loadingMore = false, onLoadMore, ...rows }: Props) {
  const pager = usePager({ items: rows.items, hasMore, fetching: loadingMore, fetchMore: onLoadMore });
  const { modal, expenseId, open, close } = useModalParam();
  const settling = modal === "settle-expense" ? rows.items.find((item) => item.id === expenseId) : undefined;

  return (
    <Card className={className}>
      <h2 className="text-[17px] font-semibold">History</h2>
      <p className="text-sm text-muted-foreground">Only expenses and payments you are involved in</p>
      <HistoryRows
        {...rows}
        items={pager.rows}
        onSelectPayment={(id) => open("payment", { payment: id })}
        onSettleExpense={(id) => open("settle-expense", { expense: id })}
      />
      <Pager pager={pager} />
      <PaymentModal items={rows.items} members={rows.members} meId={rows.meId} />
      {settling && isExpense(settling) && (
        <SettleExpenseDialog groupId={groupId} item={settling} members={rows.members} meId={rows.meId} onClose={close} />
      )}
    </Card>
  );
}
