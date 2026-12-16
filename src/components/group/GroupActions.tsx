import { Button } from "@/components/ui/button";
import { useOnline } from "@/hooks/useOnline";

const COMING_SOON = "Coming soon";

type Props = { onAddExpense: () => void; onMembers: () => void; withMembers?: boolean; className?: string };

// Settle up arrives with its own screen
export function GroupActions({ onAddExpense, onMembers, withMembers = true, className = "" }: Props) {
  const online = useOnline();

  return (
    <div className={`gap-2 ${className}`}>
      {withMembers && (
        <Button variant="outline" className="h-11 px-4" onClick={onMembers}>
          Members
        </Button>
      )}
      <Button variant="outline" className="h-11 px-4" disabled title={COMING_SOON}>
        Settle up
      </Button>
      <Button className="h-11 px-4" disabled={!online} onClick={onAddExpense}>
        Add expense
      </Button>
    </div>
  );
}
