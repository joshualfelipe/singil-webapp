import { Card } from "@/components/group/Card";
import { Button } from "@/components/ui/button";

type Props = { onAddExpense: () => void; onAddPeople: () => void; className?: string };

export function EmptyHistoryCard({ onAddExpense, onAddPeople, className = "" }: Props) {
  return (
    <Card className={`px-6 py-14 text-center ${className}`}>
      <h2 className="text-xl font-semibold">No expenses yet</h2>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Add people, then add the first expense to start tracking who owes whom.
      </p>
      <div className="mt-5 flex justify-center gap-2">
        <Button variant="outline" className="h-11 px-4" onClick={onAddPeople}>
          Add people
        </Button>
        <Button className="h-11 px-4" onClick={onAddExpense}>
          Add expense
        </Button>
      </div>
    </Card>
  );
}
