import { useState } from "react";
import type { components } from "@/api/schema";
import { BalanceCard } from "@/components/group/BalanceCard";
import { EmptyHistoryCard } from "@/components/group/EmptyHistoryCard";
import { GroupActions } from "@/components/group/GroupActions";
import { HistoryCard } from "@/components/group/HistoryCard";
import { SettledCard } from "@/components/group/SettledCard";
import { PeopleCard } from "@/components/group/PeopleCard";
import { Button } from "@/components/ui/button";
import { useMoreHistory } from "@/hooks/useHistory";
import { withFormerMembers } from "@/lib/history";

type Overview = components["schemas"]["GroupOverviewResponse"];

// Two columns from 900px: History on the left, balance and people on the right.
// The first row fits its content, so People sits right under the balance card however long History is
const HISTORY_COLUMN = "min-[900px]:col-start-1 min-[900px]:row-span-2 min-[900px]:row-start-1";

type Props = {
  groupId: string;
  data: Overview;
  meId: string;
  onAddExpense: () => void;
  onMembers: () => void;
  onSettle: () => void;
  onEditExpense: (expenseId: string) => void;
};

// The Expenses tab: my balance, balance with each person and active History with load more
export function ExpensesTab({ groupId, data, meId, onAddExpense, onMembers, onSettle, onEditExpense }: Props) {
  const more = useMoreHistory(groupId, data.group.version, data.next_cursor ?? null);
  const extraPages = more.data?.pages ?? [];
  const items = [...data.history, ...extraPages.flatMap((page) => page.items)];
  const people = withFormerMembers(data.members, data.former_members, ...extraPages.map((page) => page.former_members));
  const [showSettled, setShowSettled] = useState(false);
  const nextCursor = extraPages.length > 0 ? extraPages[extraPages.length - 1].next_cursor : data.next_cursor;

  return (
    <div className="grid items-start gap-4 min-[900px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] min-[900px]:grid-rows-[auto_1fr] min-[900px]:gap-6">
      <BalanceCard
        netCentavos={data.my_net_centavos}
        totalSpentCentavos={data.total_spent_centavos}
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
        <div className={`${HISTORY_COLUMN} grid gap-4`}>
          <HistoryCard
            groupId={groupId}
            items={items}
            members={people}
            meId={meId}
            onSelect={onEditExpense}
            hasMore={!!nextCursor}
            loadingMore={more.isFetchingNextPage}
            onLoadMore={() => more.fetchNextPage()}
          />
          {data.settled_count > 0 && (
            <Button variant="outline" className="h-11" aria-expanded={showSettled} onClick={() => setShowSettled(!showSettled)}>
              {showSettled ? "Hide settled expenses" : `Show settled expenses (${data.settled_count})`}
            </Button>
          )}
          {showSettled && <SettledCard groupId={groupId} members={data.members} meId={meId} onEditExpense={onEditExpense} />}
        </div>
      )}
    </div>
  );
}
