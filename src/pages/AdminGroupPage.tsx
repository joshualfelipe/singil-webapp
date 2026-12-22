import { ArrowLeft, Pencil } from "lucide-react";
import { Link, NavLink, useNavigate, useParams } from "react-router";
import { isGroupGone, loadErrorMessage } from "@/api/errors";
import { AdminPaymentDialog } from "@/components/admin/AdminPaymentDialog";
import { LedgerRow } from "@/components/admin/LedgerRows";
import { AddExpenseDialog } from "@/components/expense/AddExpenseDialog";
import { DeleteExpenseDialog } from "@/components/expense/DeleteExpenseDialog";
import { EditExpenseDialog } from "@/components/expense/EditExpenseDialog";
import { CurrencyBadge } from "@/components/CurrencyBadge";
import { ErrorCard } from "@/components/ErrorCard";
import { ActivityCard } from "@/components/group/ActivityCard";
import { Avatar } from "@/components/group/Avatar";
import { Card, Row } from "@/components/group/Card";
import { LoadMoreButton } from "@/components/group/LoadMoreButton";
import { MembersDialog } from "@/components/group/MembersDialog";
import { MoneyProvider } from "@/components/group/MoneyProvider";
import { RenameGroupDialog } from "@/components/group/RenameGroupDialog";
import { Button } from "@/components/ui/button";
import { useAdminLedger } from "@/hooks/useAdmin";
import { useMoney } from "@/hooks/useMoney";
import { useModalParam } from "@/hooks/useModalParam";
import { useUndoSettlement } from "@/hooks/useSettlements";
import { withFormerMembers } from "@/lib/history";
import { describeBalance } from "@/lib/money";
import { TONE_CLASS } from "@/lib/tone";

const TAB = "border-b-2 px-4 py-3 font-semibold";

function Balances({ members }: { members: { user_id: string; name: string; net_centavos: number }[] }) {
  const money = useMoney();

  return (
    <Card>
      <h2 className="text-[17px] font-semibold">Balances</h2>
      <p className="text-sm text-muted-foreground">What each member is owed (+) or owes (−) in the whole group</p>
      {members.map((member) => {
        const balance = describeBalance(member.net_centavos, money);
        return (
          <Row key={member.user_id} striped>
            <span className="flex min-w-0 items-center gap-3">
              <Avatar name={member.name} />
              <span className="truncate font-semibold">{member.name}</span>
            </span>
            <span className={`text-sm font-semibold ${TONE_CLASS[balance.tone]}`}>{balance.label}</span>
          </Row>
        );
      })}
    </Card>
  );
}

// An admin's whole-group view: every expense and payment, everyone's balance, and the full log
export default function AdminGroupPage({ tab = "ledger" }: { tab?: "ledger" | "activity" }) {
  const { groupId = "" } = useParams();
  const navigate = useNavigate();
  const { open } = useModalParam();
  const ledger = useAdminLedger(groupId);
  const undo = useUndoSettlement();
  const first = ledger.data?.pages[0];
  const items = ledger.data?.pages.flatMap((page) => page.items) ?? [];
  const people = first ? withFormerMembers(first.members, ...ledger.data!.pages.map((page) => page.former_members)) : [];

  if (ledger.isError && !first) {
    const message = isGroupGone(ledger.error) ? "This group doesn’t exist" : loadErrorMessage(ledger.error);
    return (
      <main className="mx-auto grid max-w-3xl gap-4 p-4">
        <ErrorCard onRetry={() => ledger.refetch()} message={message} />
      </main>
    );
  }
  if (!first) return <main className="mx-auto max-w-3xl p-4 text-muted-foreground">Loading…</main>;

  const { group } = first;
  const asMe = group.created_by; // the creator's id makes the dialogs offer the owner-only actions
  return (
    <main className="mx-auto grid max-w-4xl gap-4 p-4 min-[900px]:p-8">
      <MoneyProvider currency={group.currency}>
        <header className="flex items-center gap-2">
          <Link to="/admin" aria-label="Back to all groups" className="flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-muted">
            <ArrowLeft className="size-6" />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-0.5">
              <h1 className="truncate text-xl font-semibold min-[900px]:text-[28px]">{group.name}</h1>
              <button type="button" aria-label="Rename group" onClick={() => open("rename")} className="flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted">
                <Pencil className="size-5" />
              </button>
            </div>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              Admin view · {first.members.length} members · <CurrencyBadge currency={group.currency} className="size-5 text-xs" />
            </p>
          </div>
        </header>
        <div className="flex flex-wrap items-center gap-2">
          <Button className="h-11 px-4" onClick={() => open("add-expense")}>
            Add expense
          </Button>
          <Button variant="outline" className="h-11 px-4" onClick={() => open("admin-payment")}>
            Record payment
          </Button>
          <Button variant="outline" className="h-11 px-4" onClick={() => open("members")}>
            Members
          </Button>
          <label className="ml-auto flex items-center gap-2 text-sm">
            View as
            <select
              aria-label="View as a member"
              value=""
              onChange={(event) => event.target.value && navigate(`/admin/groups/${groupId}/as/${event.target.value}`)}
              className="h-11 rounded-lg border border-line bg-card px-3"
            >
              <option value="">Choose a member</option>
              {first.members.map((member) => (
                <option key={member.user_id} value={member.user_id}>
                  {member.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <nav aria-label="Admin sections" className="flex gap-1 border-b border-line">
          <NavLink to={`/admin/groups/${groupId}`} end className={({ isActive }) => `${TAB} ${isActive ? "border-accent text-accent" : "border-transparent text-muted-foreground"}`}>
            Ledger
          </NavLink>
          <NavLink to={`/admin/groups/${groupId}/activity`} className={({ isActive }) => `${TAB} ${isActive ? "border-accent text-accent" : "border-transparent text-muted-foreground"}`}>
            Activity
          </NavLink>
        </nav>
        {tab === "ledger" && (
          <>
            <Balances members={first.members} />
            <Card>
              <h2 className="text-[17px] font-semibold">Every expense and payment</h2>
              <p className="text-sm text-muted-foreground">Group total spent: <TotalSpent centavos={first.total_spent_centavos} /></p>
              {items.length === 0 && <p className="mt-3 text-sm text-muted-foreground">Nothing here yet.</p>}
              {items.map((item) => (
                <LedgerRow key={item.id} item={item} people={people} onEditExpense={(id) => open("edit-expense", { expense: id })} onUndo={(id) => undo.mutate(id)} />
              ))}
              {ledger.hasNextPage && <LoadMoreButton onClick={() => ledger.fetchNextPage()} loading={ledger.isFetchingNextPage} />}
            </Card>
          </>
        )}
        {tab === "activity" && <ActivityCard groupId={groupId} members={people} meId="" asAdmin />}
        <AddExpenseDialog groupId={groupId} members={first.members} meId={asMe} />
        <EditExpenseDialog members={first.members} meId={asMe} />
        <AdminPaymentDialog groupId={groupId} members={first.members} />
        <DeleteExpenseDialog />
        <RenameGroupDialog groupId={groupId} currentName={group.name} currentCurrency={group.currency} createdBy={group.created_by} meId={asMe} />
        <MembersDialog groupId={groupId} groupName={group.name} createdBy={group.created_by} members={first.members} balances={[]} meId={asMe} />
      </MoneyProvider>
    </main>
  );
}

function TotalSpent({ centavos }: { centavos: number }) {
  return <>{useMoney()(centavos)}</>;
}
