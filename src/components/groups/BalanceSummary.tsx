import { Link } from "react-router";
import { moneyIn } from "@/lib/money";

type GroupBalance = { id: string; name: string; currency: string; my_net_centavos: number };

function Total({ label, centavos, currency, className }: { label: string; centavos: number; currency: string; className: string }) {
  return (
    <div className="rounded-card border border-line bg-card p-4">
      <p className="text-[13px] text-muted-foreground">{label}</p>
      <p className={`text-xl font-semibold ${className}`}>{moneyIn(currency)(centavos)}</p>
    </div>
  );
}

// Totals across the groups of each currency (different currencies are never added together),
// plus the groups where you still owe money
export function BalanceSummary({ groups }: { groups: GroupBalance[] }) {
  const currencies = [...new Set(groups.map((g) => g.currency))];
  const toSettle = groups.filter((g) => g.my_net_centavos < 0);

  return (
    <section aria-label="Balance summary" className="mb-4 grid gap-3">
      {currencies.map((currency) => {
        const inCurrency = groups.filter((g) => g.currency === currency);
        const owed = inCurrency.reduce((sum, g) => sum + Math.max(g.my_net_centavos, 0), 0);
        const owe = inCurrency.reduce((sum, g) => sum + Math.max(-g.my_net_centavos, 0), 0);
        const suffix = currencies.length > 1 ? ` · ${currency}` : "";
        return (
          <div key={currency} className="grid grid-cols-2 gap-3">
            <Total label={`You owe${suffix}`} centavos={owe} currency={currency} className="text-owe" />
            <Total label={`You are owed${suffix}`} centavos={owed} currency={currency} className="text-accent" />
          </div>
        );
      })}
      {toSettle.length > 0 && (
        <div className="rounded-card border border-line bg-card p-4">
          <h2 className="mb-2 text-[13px] font-semibold text-muted-foreground">Needs attention</h2>
          <ul className="grid gap-2">
            {toSettle.map((group) => (
              <li key={group.id} className="flex items-center justify-between gap-3">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{group.name}</span>
                  <span className="block text-xs font-semibold text-owe">{moneyIn(group.currency)(-group.my_net_centavos)} to settle</span>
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
