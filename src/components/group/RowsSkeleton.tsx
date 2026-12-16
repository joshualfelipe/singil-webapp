// Placeholder rows shown while a list is loading
export function RowsSkeleton({ label }: { label: string }) {
  return (
    <div aria-busy="true" aria-label={label} className="mt-3 grid gap-3">
      {[0, 1, 2].map((row) => (
        <div key={row} className="animate-pulse space-y-2 py-2">
          <div className="h-4 w-3/4 rounded bg-muted" />
          <div className="h-3 w-1/3 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}
