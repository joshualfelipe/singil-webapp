import { Loader2 } from "lucide-react";

// Shown while the sign-in state is being checked, in the current theme
export function LoadingScreen() {
  return (
    <main aria-busy="true" aria-label="Loading" className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background">
      <p className="text-[28px] font-semibold text-accent">Singil</p>
      <Loader2 className="size-5 animate-spin text-muted-foreground" aria-hidden />
    </main>
  );
}
