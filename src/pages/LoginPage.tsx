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

export default function LoginPage() {
  const { session, loading } = useSession();

  if (loading) return null;
  if (session) return <Navigate to="/groups" replace />;

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-card border border-line bg-card p-8 text-center">
        <h1 className="text-3xl font-semibold text-accent">Singil</h1>
        <p className="mt-2 mb-8 text-sm">Split expenses with friends, no math.</p>
        <Button className="h-12 w-full" onClick={signInWithGoogle}>
          Continue with Google
        </Button>
      </div>
    </main>
  );
}
