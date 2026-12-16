import type { components } from "@/api/schema";
import { BalanceCard } from "@/components/group/BalanceCard";
import { EmptyHistoryCard } from "@/components/group/EmptyHistoryCard";
import { GroupActions } from "@/components/group/GroupActions";
import { HistoryCard } from "@/components/group/HistoryCard";
import { PeopleCard } from "@/components/group/PeopleCard";

type Overview = components["schemas"]["GroupOverviewResponse"];

// Two columns from 900px: History on the left, balance and people on the right
const HISTORY_COLUMN = "min-[900px]:col-start-1 min-[900px]:row-span-2 min-[900px]:row-start-1";

type Props = {
  data: Overview;
  meId: string;
  onAddExpense: () => void;
  onMembers: () => void;
  onSettle: () => void;
  onEditExpense: (expenseId: string) => void;
};

// The Expenses tab: my balance, balance with each person and active History with load more
export function ExpensesTab({ data, meId, onAddExpense, onMembers, onSettle, onEditExpense }: Props) {
  return (
    <div className="grid items-start gap-4 min-[900px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] min-[900px]:gap-6">
      <BalanceCard
        netCentavos={data.my_net_centavos}
        actions={
          <GroupActions
            onAddExpense={onAddExpense}
            onMembers={onMembers}
            onSettle={onSettle}
            withMembers={false}
            className="mt-4 flex min-[900px]:hidden"
          />
        }
      />
      <PeopleCard members={data.members} balances={data.my_balances} onAddPeople={onMembers} />
      {data.history.length === 0 && data.settled_count === 0 ? (
        <EmptyHistoryCard onAddExpense={onAddExpense} onAddPeople={onMembers} className={HISTORY_COLUMN} />
      ) : (
        <HistoryCard
          className={HISTORY_COLUMN}
          items={data.history}
          members={data.members}
          meId={meId}
          onSelect={onEditExpense}
        />
      )}
    </div>
  );
}
