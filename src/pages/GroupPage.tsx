import { useParams } from "react-router";
import { isGroupGone, loadErrorMessage } from "@/api/errors";
import { AddExpenseDialog } from "@/components/expense/AddExpenseDialog";
import { DeleteExpenseDialog } from "@/components/expense/DeleteExpenseDialog";
import { EditExpenseDialog } from "@/components/expense/EditExpenseDialog";
import { ErrorCard } from "@/components/ErrorCard";
import { GroupAccessCard } from "@/components/GroupAccessCard";
import { BalanceCard } from "@/components/group/BalanceCard";
import { EmptyHistoryCard } from "@/components/group/EmptyHistoryCard";
import { GroupActions } from "@/components/group/GroupActions";
import { GroupHeader } from "@/components/group/GroupHeader";
import { GroupSkeleton } from "@/components/group/GroupSkeleton";
import { MembersDialog } from "@/components/group/MembersDialog";
import { SettleDialog } from "@/components/settle/SettleDialog";
import { GroupTabs } from "@/components/group/GroupTabs";
import { HistoryCard } from "@/components/group/HistoryCard";
import { PeopleCard } from "@/components/group/PeopleCard";
import { RenameGroupDialog } from "@/components/group/RenameGroupDialog";
import { useAfterDelay } from "@/hooks/useAfterDelay";
import { useGroupOverview } from "@/hooks/useGroupOverview";
import { useModalParam } from "@/hooks/useModalParam";
import { useSession } from "@/hooks/useSession";

// Two columns from 900px: History on the left, balance and people on the right
const HISTORY_COLUMN = "min-[900px]:col-start-1 min-[900px]:row-span-2 min-[900px]:row-start-1";

export default function GroupPage() {
  const { groupId = "" } = useParams();
  const { session } = useSession();
  const overview = useGroupOverview(groupId);
  const { open } = useModalParam();
  const showSkeleton = useAfterDelay(overview.isPending);
  const data = overview.data;
  const meId = session?.user.id ?? "";
  const addExpense = () => open("add-expense");
  const openMembers = () => open("members");
  const openSettle = () => open("settle");

  return (
    <main className="mx-auto grid max-w-6xl gap-4 p-4 min-[900px]:p-8">
      {showSkeleton && <GroupSkeleton />}
      {overview.isError &&
        (isGroupGone(overview.error) ? (
          <GroupAccessCard error={overview.error} />
        ) : (
          <ErrorCard onRetry={() => overview.refetch()} message={loadErrorMessage(overview.error)} />
        ))}
      {data && (
        <>
          <GroupHeader
            group={data.group}
            memberCount={data.members.length}
            updatedAt={overview.dataUpdatedAt}
            onAddExpense={addExpense}
            onMembers={openMembers}
            onSettle={openSettle}
            onRename={() => open("rename")}
          />
          <GroupTabs settledCount={data.settled_count} />
          <div className="grid items-start gap-4 min-[900px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] min-[900px]:gap-6">
            <BalanceCard
              netCentavos={data.my_net_centavos}
              actions={<GroupActions onAddExpense={addExpense} onMembers={openMembers} onSettle={openSettle} withMembers={false} className="mt-4 flex min-[900px]:hidden" />}
            />
            <PeopleCard members={data.members} balances={data.my_balances} onAddPeople={openMembers} />
            {data.history.length === 0 && data.settled_count === 0 ? (
              <EmptyHistoryCard onAddExpense={addExpense} onAddPeople={openMembers} className={HISTORY_COLUMN} />
            ) : (
              <HistoryCard
                className={HISTORY_COLUMN}
                items={data.history}
                members={data.members}
                meId={meId}
                onSelect={(expenseId) => open("edit-expense", { expense: expenseId })}
              />
            )}
          </div>
          <AddExpenseDialog groupId={groupId} members={data.members} meId={meId} />
          <EditExpenseDialog members={data.members} meId={meId} />
          <DeleteExpenseDialog />
          <RenameGroupDialog groupId={groupId} currentName={data.group.name} />
          <SettleDialog
            groupId={groupId}
            members={data.members}
            balances={data.my_balances}
            suggested={data.suggested_payments}
            meId={meId}
          />
          <MembersDialog groupId={groupId} members={data.members} balances={data.my_balances} meId={meId} />
        </>
      )}
    </main>
  );
}
