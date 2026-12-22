import { Eye, EyeOff } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/group/Card";
import { useHideTotal } from "@/hooks/useHideTotal";
import { useMoney } from "@/hooks/useMoney";
import { describeHeadline } from "@/lib/money";
import { TONE_CLASS } from "@/lib/tone";

type Props = { netCentavos: number; totalSpentCentavos: number; actions?: ReactNode };

export function BalanceCard({ netCentavos, totalSpentCentavos, actions }: Props) {
  const money = useMoney();
  const headline = describeHeadline(netCentavos, money);
  const [hidden, toggleHidden] = useHideTotal();

  return (
    <Card>
      <p className="text-sm text-muted-foreground">Your balance</p>
      <p className={`mt-1 text-[28px] font-semibold ${TONE_CLASS[headline.tone]}`}>{headline.label}</p>
      <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
        Group total spent:
        <span className="font-semibold text-foreground">{hidden ? "••••" : money(totalSpentCentavos)}</span>
        <button
          type="button"
          aria-label={hidden ? "Show group total" : "Hide group total"}
          aria-pressed={hidden}
          onClick={toggleHidden}
          className="flex size-8 items-center justify-center rounded-lg hover:bg-muted"
        >
          {hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </p>
      {actions}
    </Card>
  );
}
