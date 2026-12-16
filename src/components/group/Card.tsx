import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-card border border-line bg-card p-5 ${className}`}>{children}</section>;
}

// Every second row gets a faint tint so the rows are easy to tell apart (light and dark)
const ROW = "-mx-2 flex items-center justify-between gap-3 border-t border-line px-2 py-3 first-of-type:mt-3 even:bg-muted/60";

export function Row({ children, onSelect }: { children: ReactNode; onSelect?: () => void }) {
  if (!onSelect) return <div className={ROW}>{children}</div>;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && onSelect()}
      className={`${ROW} cursor-pointer hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none`}
    >
      {children}
    </div>
  );
}
