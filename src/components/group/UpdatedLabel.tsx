import { useNow } from "@/hooks/useNow";
import { relativeTime } from "@/lib/relativeTime";

// Desktop-only freshness hint under the group name (spec 9 navigation)
export function UpdatedLabel({ updatedAt }: { updatedAt: number }) {
  const now = useNow();
  return (
    <p className="hidden text-xs text-muted-foreground min-[900px]:block">
      Updated {relativeTime(updatedAt, now)}
    </p>
  );
}
