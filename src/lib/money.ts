const peso = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });

// Money is stored as integer centavos; only display divides by 100
export function formatPeso(centavos: number) {
  return peso.format(centavos / 100);
}

export type BalanceTone = "owed" | "owe" | "settled";

// Balances always use words, not only color (spec section 9)
export function describeBalance(netCentavos: number): { label: string; tone: BalanceTone } {
  if (netCentavos > 0) return { label: `you are owed ${formatPeso(netCentavos)}`, tone: "owed" };
  if (netCentavos < 0) return { label: `you owe ${formatPeso(-netCentavos)}`, tone: "owe" };
  return { label: "settled up", tone: "settled" };
}
