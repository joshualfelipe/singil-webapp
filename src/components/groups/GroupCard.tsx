import { useState } from "react";
import { Link } from "react-router";
import type { components } from "@/api/schema";
import { DeleteGroupDialog } from "@/components/group/DeleteGroupDialog";
import { GroupMenu } from "@/components/groups/GroupMenu";
import { useSession } from "@/hooks/useSession";
import { moneyIn } from "@/lib/money";
import { TONE_CLASS } from "@/lib/tone";

type GroupSummary = components["schemas"]["GroupSummary"];

function balanceOf(net: number) {
  if (net > 0) return { words: "you are owed", tone: "owed", amount: net } as const;
  if (net < 0) return { words: "you owe", tone: "owe", amount: -net } as const;
  return { words: "settled up", tone: "settled", amount: 0 } as const;
}

// The amount sits on the right so it is the first thing you see; the "..." hides or deletes the group
export function GroupCard({ group }: { group: GroupSummary }) {
  const { session } = useSession();
  const [deleting, setDeleting] = useState(false);
  const balance = balanceOf(group.my_net_centavos);
  const members = group.member_count === 1 ? "1 member" : `${group.member_count} members`;

  return (
    <li className="flex items-center gap-1 rounded-card border border-line bg-card pr-2 hover:border-accent">
      <Link
        to={`/groups/${group.id}`}
        className="flex min-w-0 flex-1 items-center justify-between gap-4 rounded-card p-4 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <span className="min-w-0">
          <h2 className="truncate text-base font-semibold">{group.name}</h2>
          <span className="block text-sm text-muted-foreground">{members}</span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-sm text-muted-foreground">{balance.words}</span>
          {balance.amount > 0 && (
            <span className={`block text-lg font-semibold ${TONE_CLASS[balance.tone]}`}>
              {moneyIn(group.currency)(balance.amount)}
            </span>
          )}
        </span>
      </Link>
      <GroupMenu
        groupId={group.id}
        hidden={group.hidden}
        canDelete={group.created_by === session?.user.id}
        onDelete={() => setDeleting(true)}
      />
      {deleting && <DeleteGroupDialog groupId={group.id} groupName={group.name} onClose={() => setDeleting(false)} />}
    </li>
  );
}
