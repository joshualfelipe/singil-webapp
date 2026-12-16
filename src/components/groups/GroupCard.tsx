import type { components } from "@/api/schema";
import { type BalanceTone, describeBalance } from "@/lib/money";

type GroupSummary = components["schemas"]["GroupSummary"];

const TONE_CLASS: Record<BalanceTone, string> = {
  owed: "text-accent",
  owe: "text-owe",
  settled: "text-muted-foreground",
};

export function GroupCard({ group }: { group: GroupSummary }) {
  const balance = describeBalance(group.my_net_centavos);
  const members = group.member_count === 1 ? "1 member" : `${group.member_count} members`;

  return (
    <li className="rounded-card border border-line bg-card p-4">
      <h2 className="text-base font-semibold">{group.name}</h2>
      <p className="text-sm text-muted-foreground">{members}</p>
      <p className={`mt-2 text-sm font-semibold ${TONE_CLASS[balance.tone]}`}>{balance.label}</p>
    </li>
  );
}
