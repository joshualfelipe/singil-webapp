import type { components } from "@/api/schema";
import { Row } from "@/components/group/Card";
import { Button } from "@/components/ui/button";
import { useMoney } from "@/hooks/useMoney";
import { formatDate } from "@/lib/dates";
import { memberName } from "@/lib/history";

type Item = components["schemas"]["AdminLedger"]["items"][number];
type People = components["schemas"]["MemberResponse"][];

type Props = { item: Item; people: People; onEditExpense: (id: string) => void; onUndo: (id: string) => void };

// One expense or payment, as the group as a whole sees it (no "you")
export function LedgerRow({ item, people, onEditExpense, onUndo }: Props) {
  const money = useMoney();
  const name = (id: string) => memberName(people, id, "");

  if (item.type === "settlement") {
    return (
      <Row striped>
        <div className="min-w-0">
          <p className="font-semibold">
            {name(item.from_user)} paid {name(item.to_user)} {money(item.amount_centavos)}
          </p>
          <p className="text-sm text-muted-foreground">Payment · {formatDate(item.settled_on)}</p>
        </div>
        <Button variant="outline" className="h-11 shrink-0 px-4" onClick={() => onUndo(item.id)}>
          Undo
        </Button>
      </Row>
    );
  }
  return (
    <Row striped onSelect={() => onEditExpense(item.id)}>
      <div className="min-w-0">
        <p className="truncate font-semibold">{item.description}</p>
        <p className="text-sm text-muted-foreground">
          {name(item.paid_by)} paid {money(item.amount_centavos)} · {formatDate(item.expense_date)}
        </p>
        <p className="text-sm text-muted-foreground">
          Split: {item.splits.map((split) => `${name(split.user_id)} ${money(split.share_centavos)}`).join(", ")}
        </p>
      </div>
    </Row>
  );
}
