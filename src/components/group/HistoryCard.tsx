import type { components } from "@/api/schema";
import { Card, Row } from "@/components/group/Card";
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

type ExpenseRowProps = { item: ExpenseItem; members: Members; meId: string; onSelect: () => void };

function ExpenseRow({ item, members, meId, onSelect }: ExpenseRowProps) {
  const effect = describeExpense(item, meId);

  return (
    <Row onSelect={onSelect}>
      <div className="min-w-0">
        <p className="font-semibold">{item.description}</p>
        <p className="text-sm text-muted-foreground">
          {formatDate(item.expense_date)} · {describePayer(item, members, meId)}
        </p>
        {item.note && <p className="truncate text-sm italic text-muted-foreground">“{item.note}”</p>}
      </div>
      <p className={`whitespace-nowrap text-right text-sm font-semibold ${TONE_CLASS[effect.tone]}`}>
        {effect.label}
      </p>
    </Row>
  );
}

type SettlementRowProps = { item: SettlementItem; members: Members; meId: string };

function SettlementRow({ item, members, meId }: SettlementRowProps) {
  const payment = describeSettlement(item, members, meId);

  return (
    <Row>
      <div className="min-w-0">
        <p className="font-semibold">Payment</p>
        <p className="text-sm text-muted-foreground">
          {formatDate(item.settled_on)} · {payment.title}
        </p>
      </div>
      <p className={`whitespace-nowrap text-right text-sm font-semibold ${TONE_CLASS[payment.tone]}`}>
        {payment.label}
      </p>
    </Row>
  );
}

type RowsProps = { items: HistoryItem[]; members: Members; meId: string; onSelect: (expenseId: string) => void };

// Expenses open the edit modal; payments are read-only (undo is the toast right after recording)
export function HistoryRows({ items, members, meId, onSelect }: RowsProps) {
  return items.map((item) =>
    isExpense(item) ? (
      <ExpenseRow key={item.id} item={item} members={members} meId={meId} onSelect={() => onSelect(item.id)} />
    ) : (
      <SettlementRow key={item.id} item={item} members={members} meId={meId} />
    ),
  );
}

type Props = RowsProps & { className?: string };

export function HistoryCard({ className, ...rows }: Props) {
  return (
    <Card className={className}>
      <h2 className="text-[17px] font-semibold">History</h2>
      <p className="text-sm text-muted-foreground">Only expenses and payments you are involved in</p>
      <HistoryRows {...rows} />
    </Card>
  );
}
