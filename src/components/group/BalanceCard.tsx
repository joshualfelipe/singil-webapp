import type { ReactNode } from "react";
import { Card } from "@/components/group/Card";
import { useMoney } from "@/hooks/useMoney";
import { describeHeadline } from "@/lib/money";
import { TONE_CLASS } from "@/lib/tone";

export function BalanceCard({ netCentavos, actions }: { netCentavos: number; actions?: ReactNode }) {
  const headline = describeHeadline(netCentavos, useMoney());

  return (
    <Card>
      <p className="text-sm text-muted-foreground">Your balance</p>
      <p className={`mt-1 text-[28px] font-semibold ${TONE_CLASS[headline.tone]}`}>{headline.label}</p>
      {actions}
    </Card>
  );
}
