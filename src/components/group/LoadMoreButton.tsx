import { Button } from "@/components/ui/button";

type Props = { loading: boolean; onClick: () => void };

export function LoadMoreButton({ loading, onClick }: Props) {
  return (
    <Button variant="outline" className="mt-3 h-11 w-full" disabled={loading} onClick={onClick}>
      {loading ? "Loading…" : "Load more"}
    </Button>
  );
}
