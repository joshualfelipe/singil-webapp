import type { BalanceTone } from "@/lib/money";

// Text color per balance tone; wording always carries the meaning too (spec section 9)
export const TONE_CLASS: Record<BalanceTone, string> = {
  owed: "text-accent",
  owe: "text-owe",
  settled: "text-muted-foreground",
};
