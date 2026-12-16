import { Card } from "@/components/group/Card";

export function EmptyHistoryCard({ className }: { className?: string }) {
  return (
    <Card className={`px-6 py-14 text-center ${className}`}>
      <h2 className="text-xl font-semibold">No expenses yet</h2>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Add people, then add the first expense to start tracking who owes whom.
      </p>
    </Card>
  );
}
