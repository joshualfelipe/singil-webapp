import { Button } from "@/components/ui/button";
import { useOnline } from "@/hooks/useOnline";

type Props = { onAddExpense: () => void; onMembers: () => void; onSettle: () => void; withMembers?: boolean; className?: string };

export function GroupActions({ onAddExpense, onMembers, onSettle, withMembers = true, className = "" }: Props) {
  const online = useOnline();

  return (
    <div className={`gap-2 ${className}`}>
      {withMembers && (
        <Button variant="outline" className="h-11 px-4" onClick={onMembers}>
          Members
        </Button>
      )}
      <Button variant="outline" className="h-11 px-4" onClick={onSettle}>
        Settle up
      </Button>
      <Button className="h-11 px-4" disabled={!online} onClick={onAddExpense}>
        Add expense
      </Button>
    </div>
  );
}
