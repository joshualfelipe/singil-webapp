import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/lib/supabase";

// Placeholder behind the login guard; the groups list arrives with the API client
export default function GroupsPage() {
  const { session } = useSession();

  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Groups</h1>
      <p className="my-4 text-sm">Signed in as {session?.user.email}</p>
      <Button variant="outline" onClick={() => supabase.auth.signOut()}>
        Sign out
      </Button>
    </main>
  );
}
