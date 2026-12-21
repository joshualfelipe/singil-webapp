import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import type { components } from "@/api/schema";
import { DeleteGroupDialog } from "@/components/group/DeleteGroupDialog";
import { describeBalance, moneyIn } from "@/lib/money";
import { TONE_CLASS } from "@/lib/tone";

type GroupSummary = components["schemas"]["GroupSummary"];

export function GroupCard({ group, meId }: { group: GroupSummary; meId: string }) {
  const [deleting, setDeleting] = useState(false);
  const balance = describeBalance(group.my_net_centavos, moneyIn(group.currency));
  const members = group.member_count === 1 ? "1 member" : `${group.member_count} members`;

  return (
    <li className="relative">
      <Link
        to={`/groups/${group.id}`}
        className="block rounded-card border border-line bg-card p-4 hover:border-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <h2 className="text-base font-semibold">{group.name}</h2>
        <p className="text-sm text-muted-foreground">{members}</p>
        <p className={`mt-2 text-sm font-semibold ${TONE_CLASS[balance.tone]}`}>{balance.label}</p>
      </Link>
      {group.created_by === meId && (
        <button
          type="button"
          aria-label={`Delete ${group.name}`}
          className="absolute top-1/2 right-3 flex -translate-y-1/2 size-11 items-center justify-center rounded-full text-muted-foreground hover:text-danger focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          onClick={() => setDeleting(true)}
        >
          <Trash2 className="size-5" />
        </button>
      )}
      {deleting && <DeleteGroupDialog groupId={group.id} groupName={group.name} onClose={() => setDeleting(false)} />}
    </li>
  );
}
