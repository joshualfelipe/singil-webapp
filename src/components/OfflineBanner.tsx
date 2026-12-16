import { useOnline } from "@/hooks/useOnline";

// Top-of-screen notice while offline; writes are disabled elsewhere (spec 9, D24)
export function OfflineBanner() {
  const online = useOnline();
  if (online) return null;

  return (
    <div role="status" className="sticky top-0 z-50 bg-ink px-4 py-2 text-center text-sm text-background">
      You’re offline. Changes can’t be saved until you reconnect.
    </div>
  );
}
