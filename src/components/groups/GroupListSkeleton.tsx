export function GroupListSkeleton() {
  return (
    <ul className="grid gap-3" aria-busy="true" aria-label="Loading groups">
      {[0, 1, 2].map((row) => (
        <li key={row} className="h-24 animate-pulse rounded-card border border-line bg-card" />
      ))}
    </ul>
  );
}
