import { moneyIn } from "@/lib/money";

type GroupBalance = { id: string; name: string; currency: string; my_net_centavos: number };

function Stat({ label, centavos, currency, className }: { label: string; centavos: number; currency: string; className: string }) {
  return (
    <div className="flex-1">
      <p className="text-[13px] text-muted-foreground">{label}</p>
      <p className={`text-lg font-semibold ${className}`}>{moneyIn(currency)(centavos)}</p>
    </div>
  );
}

// One slim card per currency (different currencies are never added together)
export function BalanceSummary({ groups }: { groups: GroupBalance[] }) {
  const currencies = [...new Set(groups.map((g) => g.currency))];

  return (
    <section aria-label="Balance summary" className="mb-4 grid gap-2">
      {currencies.map((currency) => {
        const inCurrency = groups.filter((g) => g.currency === currency);
        const owed = inCurrency.reduce((sum, g) => sum + Math.max(g.my_net_centavos, 0), 0);
        const owe = inCurrency.reduce((sum, g) => sum + Math.max(-g.my_net_centavos, 0), 0);
        const suffix = currencies.length > 1 ? ` · ${currency}` : "";
        return (
          <div key={currency} className="flex gap-4 rounded-card border border-line bg-card px-4 py-3">
            <Stat label={`You owe${suffix}`} centavos={owe} currency={currency} className="text-owe" />
            <Stat label={`You are owed${suffix}`} centavos={owed} currency={currency} className="text-accent" />
          </div>
        );
      })}
    </section>
  );
}
