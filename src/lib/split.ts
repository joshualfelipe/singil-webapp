import type { Money } from "@/lib/money";

export type SplitType = "equal" | "exact" | "percent" | "shares";

// One member row of the split form; `value` is what the user typed (pesos, percent or weight)
export type SplitRow = { user_id: string; included: boolean; value: string };

export type SplitStatus = { valid: boolean; message: string };

// Parses "1,250.5" into integer centavos (125050); null when it is not an amount
export function parsePesoToCentavos(text: string): number | null {
  const cleaned = text.replace(/,/g, "").trim();
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return null;
  const [whole, fraction = ""] = cleaned.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

// Amount field: digits and one decimal point only
export function sanitizeAmount(text: string): string {
  const [whole, ...rest] = text.replace(/[^\d.]/g, "").split(".");
  return rest.length === 0 ? whole : `${whole}.${rest.join("")}`;
}

// 125050 -> "1250.50", shown in the amount field on blur
export function centavosToInput(centavos: number): string {
  return (centavos / 100).toFixed(2);
}

function includedRows(rows: SplitRow[]) {
  return rows.filter((row) => row.included);
}

function equalStatus(count: number, total: number): SplitStatus {
  const people = count === 1 ? "1 person" : `${count} people`;
  return { valid: total > 0, message: `Split equally between ${people}` };
}

function exactStatus(rows: SplitRow[], total: number, money: Money): SplitStatus {
  const assigned = rows.reduce((sum, row) => sum + (parsePesoToCentavos(row.value) ?? 0), 0);
  const left = total - assigned;
  const rest = left >= 0 ? `${money(left)} left` : `${money(-left)} over`;
  return {
    valid: left === 0 && total > 0,
    message: `${money(assigned)} of ${money(total)} assigned · ${rest}`,
  };
}

function percentStatus(rows: SplitRow[]): SplitStatus {
  const hundredths = Math.round(rows.reduce((sum, row) => sum + (Number(row.value) || 0), 0) * 100);
  const left = 10000 - hundredths;
  const show = (value: number) => `${value / 100}%`;
  const rest = left >= 0 ? `${show(left)} left` : `${show(-left)} over`;
  return { valid: left === 0, message: `${show(hundredths)} of 100% assigned · ${rest}` };
}

function sharesStatus(rows: SplitRow[]): SplitStatus {
  const weights = rows.map((row) => Number(row.value));
  const valid = weights.every((weight) => Number.isFinite(weight) && weight > 0);
  const total = weights.reduce((sum, weight) => sum + (weight > 0 ? weight : 0), 0);
  return { valid, message: `${total} ${total === 1 ? "share" : "shares"} in total` };
}

// Live check under the split rows; Save stays disabled until `valid`
export function splitStatus(type: SplitType, totalCentavos: number, rows: SplitRow[], money: Money): SplitStatus {
  const included = includedRows(rows);
  if (included.length === 0) return { valid: false, message: "Pick at least one person" };

  if (type === "exact") return exactStatus(included, totalCentavos, money);
  if (type === "percent") return percentStatus(included);
  if (type === "shares") return sharesStatus(included);
  return equalStatus(included.length, totalCentavos);
}

type Participant = { user_id: string; value?: number };

// The API takes centavos for exact, a percent for percent and a weight for shares
export function toParticipants(type: SplitType, rows: SplitRow[]): Participant[] {
  return includedRows(rows).map((row) => {
    if (type === "equal") return { user_id: row.user_id };
    if (type === "exact") return { user_id: row.user_id, value: parsePesoToCentavos(row.value) ?? 0 };
    return { user_id: row.user_id, value: Number(row.value) };
  });
}

// The expense form lists me first; the other members keep their order
export function meFirst<T extends { user_id: string }>(members: T[], meId: string): T[] {
  return [...members.filter((m) => m.user_id === meId), ...members.filter((m) => m.user_id !== meId)];
}
