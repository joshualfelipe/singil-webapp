import { useParams } from "react-router";
import { isGroupGone, loadErrorMessage } from "@/api/errors";
import { AddExpenseDialog } from "@/components/expense/AddExpenseDialog";
import { DeleteExpenseDialog } from "@/components/expense/DeleteExpenseDialog";
import { EditExpenseDialog } from "@/components/expense/EditExpenseDialog";
import { ErrorCard } from "@/components/ErrorCard";
import { GroupAccessCard } from "@/components/GroupAccessCard";
import { ActivityCard } from "@/components/group/ActivityCard";
import { ExpensesTab } from "@/components/group/ExpensesTab";
import { GroupHeader } from "@/components/group/GroupHeader";
import { GroupSkeleton } from "@/components/group/GroupSkeleton";
import { MembersDialog } from "@/components/group/MembersDialog";
import { MoneyProvider } from "@/components/group/MoneyProvider";
import { SettledCard } from "@/components/group/SettledCard";
import { SettleDialog } from "@/components/settle/SettleDialog";
import { GroupTabs } from "@/components/group/GroupTabs";
import { RenameGroupDialog } from "@/components/group/RenameGroupDialog";
import { useAfterDelay } from "@/hooks/useAfterDelay";
import { useGroupOverview } from "@/hooks/useGroupOverview";
import { useRefreshOnVersion } from "@/hooks/useRefreshOnVersion";
import { useModalParam } from "@/hooks/useModalParam";
import { meFirst } from "@/lib/split";
import { useSession } from "@/hooks/useSession";
import { useViewAs } from "@/lib/viewAs";

type Tab = "expenses" | "activity" | "settled";

export default function GroupPage({ tab = "expenses" }: { tab?: Tab }) {
  const { groupId = "" } = useParams();
  const { session } = useSession();
  const overview = useGroupOverview(groupId);
  const { open } = useModalParam();
  const showSkeleton = useAfterDelay(overview.isPending);
  const data = overview.data;
  useRefreshOnVersion(groupId, data?.group.version);
  const meId = useViewAs()?.memberId ?? session?.user.id ?? "";
  const addExpense = () => open("add-expense");
  const openMembers = () => open("members");
  const openSettle = () => open("settle");
  const editExpense = (expenseId: string) => open("edit-expense", { expense: expenseId });

  return (
    <main className="mx-auto grid max-w-6xl gap-4 p-4 min-[900px]:p-8">
      {showSkeleton && <GroupSkeleton />}
      {overview.isError && (!data || isGroupGone(overview.error)) &&
        (isGroupGone(overview.error) ? (
          <GroupAccessCard error={overview.error} />
        ) : (
          <ErrorCard onRetry={() => overview.refetch()} message={loadErrorMessage(overview.error)} />
        ))}
      {data && !isGroupGone(overview.error) && (
        <MoneyProvider currency={data.group.currency}>
          <GroupHeader
            group={data.group}
            memberCount={data.members.length}
            updatedAt={overview.dataUpdatedAt}
            onAddExpense={addExpense}
            onMembers={openMembers}
            onSettle={openSettle}
            onRename={() => open("rename")}
          />
          <GroupTabs groupId={groupId} settledCount={data.settled_count} />
          {tab === "expenses" && (
            <ExpensesTab
              groupId={groupId}
              data={data}
              meId={meId}
              onAddExpense={addExpense}
              onMembers={openMembers}
              onSettle={openSettle}
              onEditExpense={editExpense}
            />
          )}
          {tab === "activity" && <ActivityCard groupId={groupId} members={data.members} meId={meId} />}
          {tab === "settled" && <SettledCard groupId={groupId} members={data.members} meId={meId} onEditExpense={editExpense} />}
          <AddExpenseDialog groupId={groupId} members={meFirst(data.members, meId)} meId={meId} />
          <EditExpenseDialog members={meFirst(data.members, meId)} meId={meId} />
          <DeleteExpenseDialog />
          <RenameGroupDialog groupId={groupId} currentName={data.group.name} currentCurrency={data.group.currency} createdBy={data.group.created_by} meId={meId} />
          <SettleDialog
            groupId={groupId}
            members={data.members}
            balances={data.my_balances}
            meId={meId}
          />
          <MembersDialog
            groupId={groupId}
            groupName={data.group.name}
            createdBy={data.group.created_by}
            members={data.members}
            balances={data.my_balances}
            meId={meId}
          />
        </MoneyProvider>
      )}
    </main>
  );
}
