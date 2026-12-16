const BLOCK = "animate-pulse rounded-card border border-line bg-card";

export function GroupSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading group" className="grid gap-4">
      <div className={`h-12 w-2/3 ${BLOCK}`} />
      <div className={`h-12 ${BLOCK}`} />
      <div className={`h-28 ${BLOCK}`} />
      <div className={`h-64 ${BLOCK}`} />
    </div>
  );
}
