const TAB = "flex-1 border-b-2 px-4 py-3 text-center font-semibold min-[900px]:flex-none";
const TAB_OFF = `${TAB} border-transparent text-muted-foreground opacity-60`;
const TAB_ON = `${TAB} border-accent text-accent`;

// Only Expenses is live; Activity and Settled arrive with their own screens
export function GroupTabs({ settledCount }: { settledCount: number }) {
  return (
    <nav aria-label="Group sections" className="flex gap-1 border-b border-line">
      <span aria-current="page" className={TAB_ON}>
        Expenses
      </span>
      <span aria-disabled="true" className={TAB_OFF}>
        Activity
      </span>
      <span aria-disabled="true" className={TAB_OFF}>
        Settled ({settledCount})
      </span>
    </nav>
  );
}
