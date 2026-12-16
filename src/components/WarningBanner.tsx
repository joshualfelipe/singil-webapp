import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

type Props = { children: ReactNode; action?: ReactNode };

// A noticeable "you can't do this yet" message, with an optional action under the text
export function WarningBanner({ children, action }: Props) {
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg border border-owe/30 bg-owe/10 p-3 text-sm text-owe">
      <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="grid gap-1">
        <p className="font-medium">{children}</p>
        {action}
      </div>
    </div>
  );
}
