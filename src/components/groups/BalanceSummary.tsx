import { moneyIn } from "@/lib/money";

type GroupBalance = { currency: string; my_net_centavos: number };

// Per currency, because different currencies are never added together; zero totals are left out
function totals(groups: GroupBalance[], pick: (net: number) => number): string[] {
  const currencies = [...new Set(groups.map((g) => g.currency))];
  return currencies.flatMap((currency) => {
    const sum = groups.filter((g) => g.currency === currency).reduce((total, g) => total + pick(g.my_net_centavos), 0);
    return sum > 0 ? [moneyIn(currency)(sum)] : [];
  });
}

// One line: "You owe ₱211.67 · You are owed THB 100.00"
export function BalanceSummary({ groups }: { groups: GroupBalance[] }) {
  const owe = totals(groups, (net) => Math.max(-net, 0));
  const owed = totals(groups, (net) => Math.max(net, 0));

  return (
    <section aria-label="Balance summary" className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
      {owe.length > 0 && (
        <p>
          You owe <span className="font-semibold text-owe">{owe.join(", ")}</span>
        </p>
      )}
      {owed.length > 0 && (
        <p>
          You are owed <span className="font-semibold text-accent">{owed.join(", ")}</span>
        </p>
      )}
      {owe.length === 0 && owed.length === 0 && <p>You’re all settled up</p>}
    </section>
  );
}
