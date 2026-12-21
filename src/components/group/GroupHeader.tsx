import { ArrowLeft, Pencil } from "lucide-react";
import { Link } from "react-router";
import type { components } from "@/api/schema";
import { GroupActions } from "@/components/group/GroupActions";
import { UpdatedLabel } from "@/components/group/UpdatedLabel";
import { CurrencyBadge } from "@/components/CurrencyBadge";

type Group = components["schemas"]["GroupDetails"];

type Props = {
  group: Group;
  memberCount: number;
  updatedAt: number;
  onAddExpense: () => void;
  onMembers: () => void;
  onSettle: () => void;
  onRename: () => void;
};

export function GroupHeader({ group, memberCount, updatedAt, onAddExpense, onMembers, onSettle, onRename }: Props) {
  const members = memberCount === 1 ? "1 member" : `${memberCount} members`;

  return (
    <header className="flex items-center gap-2">
      <Link
        to="/groups"
        aria-label="Back to groups"
        className="flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-muted"
      >
        <ArrowLeft className="size-6" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-0.5">
          <h1 className="truncate text-xl font-semibold min-[900px]:text-[28px]">{group.name}</h1>
          <button
            type="button"
            aria-label="Rename group"
            onClick={onRename}
            className="flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
          >
            <Pencil className="size-5" />
          </button>
        </div>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          {members} · <CurrencyBadge currency={group.currency} className="size-5 text-xs" /> {group.currency}
        </p>
        <UpdatedLabel updatedAt={updatedAt} />
      </div>
      <GroupActions onAddExpense={onAddExpense} onMembers={onMembers} onSettle={onSettle} className="hidden min-[900px]:flex" />
    </header>
  );
}
