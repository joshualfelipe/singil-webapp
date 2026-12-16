import { initials } from "@/lib/history";

export function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-accent"
    >
      {initials(name)}
    </span>
  );
}
