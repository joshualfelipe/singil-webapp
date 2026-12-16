import { Button } from "@/components/ui/button";

const COMING_SOON = "Coming soon";

// Members and Settle up arrive with their own screens
export function GroupActions({ className = "" }: { className?: string }) {
  return (
    <div className={`gap-2 ${className}`}>
      <Button variant="outline" className="h-11 px-4" disabled title={COMING_SOON}>
        Members
      </Button>
      <Button variant="outline" className="h-11 px-4" disabled title={COMING_SOON}>
        Settle up
      </Button>
    </div>
  );
}
