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

// My running balance with one other member; positive means they owe me
export function describePairwise(balanceCentavos: number): { label: string; tone: BalanceTone } {
  if (balanceCentavos > 0) return { label: `owes you ${formatPeso(balanceCentavos)}`, tone: "owed" };
  if (balanceCentavos < 0) return { label: `you owe ${formatPeso(-balanceCentavos)}`, tone: "owe" };
  return { label: "settled up", tone: "settled" };
}

// Big "Your balance" line on the group screen
export function describeHeadline(netCentavos: number): { label: string; tone: BalanceTone } {
  if (netCentavos > 0) return { label: `You are owed ${formatPeso(netCentavos)}`, tone: "owed" };
  if (netCentavos < 0) return { label: `You owe ${formatPeso(-netCentavos)}`, tone: "owe" };
  return { label: "You’re all settled up", tone: "owed" };
}
