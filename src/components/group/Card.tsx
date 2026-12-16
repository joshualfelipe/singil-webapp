import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-card border border-line bg-card p-5 ${className}`}>{children}</section>;
}

export function Row({ children }: { children: ReactNode }) {
  return <div className="flex items-center justify-between gap-3 border-t border-line py-3 first-of-type:mt-3">{children}</div>;
}
