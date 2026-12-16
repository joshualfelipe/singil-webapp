import { Link } from "react-router";
import { formatPeso } from "@/lib/money";

type GroupBalance = { id: string; name: string; my_net_centavos: number };

function Total({ label, centavos, className }: { label: string; centavos: number; className: string }) {
  return (
    <div className="rounded-card border border-line bg-card p-4">
      <p className="text-[13px] text-muted-foreground">{label}</p>
      <p className={`text-xl font-semibold ${className}`}>{formatPeso(centavos)}</p>
    </div>
  );
}

// Totals across every group, plus the groups where you still owe money
export function BalanceSummary({ groups }: { groups: GroupBalance[] }) {
  const owed = groups.reduce((sum, g) => sum + Math.max(g.my_net_centavos, 0), 0);
  const owe = groups.reduce((sum, g) => sum + Math.max(-g.my_net_centavos, 0), 0);
  const toSettle = groups.filter((g) => g.my_net_centavos < 0);

  return (
    <section aria-label="Balance summary" className="mb-4 grid gap-3">
      <div className="grid grid-cols-2 gap-3">
        <Total label="You owe" centavos={owe} className="text-owe" />
        <Total label="You are owed" centavos={owed} className="text-accent" />
      </div>
      {toSettle.length > 0 && (
        <div className="rounded-card border border-line bg-card p-4">
          <h2 className="mb-2 text-[13px] font-semibold text-muted-foreground">Needs attention</h2>
          <ul className="grid gap-2">
            {toSettle.map((group) => (
              <li key={group.id} className="flex items-center justify-between gap-3">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{group.name}</span>
                  <span className="block text-xs font-semibold text-owe">{formatPeso(-group.my_net_centavos)} to settle</span>
                </span>
                <Link
                  to={`/groups/${group.id}?modal=settle`}
                  className="inline-flex h-11 shrink-0 items-center rounded-lg border border-line px-4 text-sm font-semibold hover:bg-muted"
                >
                  Settle up
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
