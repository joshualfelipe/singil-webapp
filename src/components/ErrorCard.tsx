import { Button } from "@/components/ui/button";

const DEFAULT_MESSAGE = "Something went wrong. Try again";

export function ErrorCard({
  onRetry,
  message = DEFAULT_MESSAGE,
  actionLabel = "Try again",
}: {
  onRetry: () => void;
  message?: string;
  actionLabel?: string;
}) {
  return (
    <div role="alert" className="rounded-card border border-line bg-card p-4">
      <p className="mb-3 text-sm">{message}</p>
      <Button variant="outline" className="h-11" onClick={onRetry}>
        {actionLabel}
      </Button>
    </div>
  );
}
