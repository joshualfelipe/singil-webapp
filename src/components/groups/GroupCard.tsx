import { Link } from "react-router";
import type { components } from "@/api/schema";
import { describeBalance } from "@/lib/money";
import { TONE_CLASS } from "@/lib/tone";

type GroupSummary = components["schemas"]["GroupSummary"];

export function GroupCard({ group }: { group: GroupSummary }) {
  const balance = describeBalance(group.my_net_centavos);
  const members = group.member_count === 1 ? "1 member" : `${group.member_count} members`;

  return (
    <li>
      <Link
        to={`/groups/${group.id}`}
        className="block rounded-card border border-line bg-card p-4 hover:border-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <h2 className="text-base font-semibold">{group.name}</h2>
        <p className="text-sm text-muted-foreground">{members}</p>
        <p className={`mt-2 text-sm font-semibold ${TONE_CLASS[balance.tone]}`}>{balance.label}</p>
      </Link>
    </li>
  );
}
