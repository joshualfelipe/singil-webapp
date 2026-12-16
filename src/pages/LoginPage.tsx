import { useState } from "react";
import { Navigate } from "react-router";
import { LoadingScreen } from "@/components/LoadingScreen";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { AFTER_LOGIN_KEY } from "@/components/ProtectedRoute";
import { SESSION_EXPIRED_KEY } from "@/lib/queryClient";
import { supabase } from "@/lib/supabase";

async function signInWithGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin },
  });
  return error;
}

// Reads and clears the flag set when an API call came back 401
function takeSessionExpired(): boolean {
  const expired = sessionStorage.getItem(SESSION_EXPIRED_KEY) === "1";
  sessionStorage.removeItem(SESSION_EXPIRED_KEY);
  return expired;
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
  const [expired] = useState(takeSessionExpired);
  const [redirecting, setRedirecting] = useState(false);
  const [invited] = useState(
    () =>
      sessionStorage.getItem(AFTER_LOGIN_KEY)?.startsWith("/join/") ?? false,
  );

  // The page leaves for Google on success, so the spinner stays until then
  async function signIn() {
    setRedirecting(true);
    if (await signInWithGoogle()) setRedirecting(false);
  }

  if (loading) return <LoadingScreen />;
  if (session) return <Navigate to="/groups" replace />;

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-[420px] rounded-card border border-line bg-card px-6 py-8 text-center">
        <h1 className="mb-1.5 text-[28px] font-semibold text-accent">Singil</h1>
        <p className="text-lg font-semibold text-ink">
          Split bills, skip the math.
        </p>
        <p className="mt-2 mb-6 text-sm text-muted-foreground">
          Track shared expenses and see who owes whom.
        </p>
        {invited && (
          <p
            role="status"
            className="mb-4 rounded-[10px] bg-muted p-3 text-sm text-ink"
          >
            You’ve been invited to a group. Sign in to join it.
          </p>
        )}
        {expired && (
          <p role="alert" className="mb-4 text-sm text-owe">
            Your session expired
          </p>
        )}
        <Button
          variant="outline"
          className="h-12 min-h-11 w-full gap-3 rounded-[10px] border-input bg-white text-base text-ink"
          loading={redirecting}
          onClick={signIn}
        >
          {!redirecting && <GoogleMark />}
          {redirecting ? "Opening Google…" : "Continue with Google"}
        </Button>
        <p className="mt-4 text-xs text-muted-foreground">
          Your account is created the first time you sign in. We only use your
          name, email and photo.
        </p>
      </div>
    </main>
  );
}
