import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import type { components } from "@/api/schema";
import { GroupActions } from "@/components/group/GroupActions";

type Group = components["schemas"]["GroupDetails"];

type Props = { group: Group; memberCount: number; onAddExpense: () => void };

export function GroupHeader({ group, memberCount, onAddExpense }: Props) {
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
        <h1 className="truncate text-xl font-semibold min-[900px]:text-[28px]">{group.name}</h1>
        <p className="text-sm text-muted-foreground">{members} · PHP (₱)</p>
      </div>
      <GroupActions onAddExpense={onAddExpense} className="hidden min-[900px]:flex" />
    </header>
  );
}
