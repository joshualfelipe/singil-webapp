import { Navigate } from "react-router";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/lib/supabase";

function signInWithGoogle() {
  supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin },
  });
}

function GoogleMark() {
  return (
    <span
      aria-hidden="true"
      className="flex size-[22px] items-center justify-center rounded-full border border-input text-[13px] font-bold"
    >
      G
    </span>
  );
}

export default function LoginPage() {
  const { session, loading } = useSession();

  if (loading) return null;
  if (session) return <Navigate to="/groups" replace />;

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-[420px] rounded-card border border-line bg-card px-6 py-8 text-center">
        <h1 className="mb-1.5 text-[28px] font-semibold text-accent">Singil</h1>
        <p className="text-lg font-semibold text-ink">Split bills, skip the math.</p>
        <p className="mt-2 mb-6 text-sm text-muted-foreground">
          Track shared expenses and see who owes whom.
        </p>
        <Button
          variant="outline"
          className="h-12 min-h-11 w-full gap-3 rounded-[10px] border-input bg-white text-base text-ink"
          onClick={signInWithGoogle}
        >
          <GoogleMark />
          Continue with Google
        </Button>
        <p className="mt-4 text-xs text-muted-foreground">
          Your account is created the first time you sign in. We only use your name, email and
          photo.
        </p>
      </div>
    </main>
  );
}
