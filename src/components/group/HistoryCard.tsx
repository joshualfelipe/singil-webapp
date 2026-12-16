import type { components } from "@/api/schema";
import { Card, Row } from "@/components/group/Card";
import { formatDate } from "@/lib/dates";
import { describeExpense, describePayer, type ExpenseItem, type HistoryItem, isExpense } from "@/lib/history";
import { TONE_CLASS } from "@/lib/tone";

type Members = components["schemas"]["MemberResponse"][];

type RowProps = { item: ExpenseItem; members: Members; meId: string; onSelect: () => void };

function HistoryRow({ item, members, meId, onSelect }: RowProps) {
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

type Props = {
  items: HistoryItem[];
  members: Members;
  meId: string;
  onSelect: (expenseId: string) => void;
  className?: string;
};

export function HistoryCard({ items, members, meId, onSelect, className }: Props) {
  return (
    <Card className={className}>
      <h2 className="text-[17px] font-semibold">History</h2>
      <p className="text-sm text-muted-foreground">Only expenses you are involved in</p>
      {items.filter(isExpense).map((item) => (
        <HistoryRow key={item.id} item={item} members={members} meId={meId} onSelect={() => onSelect(item.id)} />
      ))}
    </Card>
  );
}
