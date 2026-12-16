import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-card border border-line bg-card p-5 ${className}`}>{children}</section>;
}

const ROW = "flex items-center justify-between gap-3 border-t border-line py-3 first-of-type:mt-3";
// History, Settled and Activity: every second row gets a faint tint so rows are easy to tell apart
const STRIPED = "-mx-2 px-2 even:bg-muted/60";

type RowProps = { children: ReactNode; onSelect?: () => void; striped?: boolean };

export function Row({ children, onSelect, striped = false }: RowProps) {
  const base = striped ? `${ROW} ${STRIPED}` : ROW;
  if (!onSelect) return <div className={base}>{children}</div>;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && onSelect()}
      className={`${base} cursor-pointer hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none`}
    >
      {children}
    </div>
  );
}
