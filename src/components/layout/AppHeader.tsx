import { Link } from "react-router";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { UserMenu } from "@/components/layout/UserMenu";
import { useMe } from "@/hooks/useMe";

// The top bar on every signed-in page
export function AppHeader() {
  const { data: me } = useMe();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card">
      <div className="flex h-14 items-center justify-between px-4 min-[900px]:px-6">
        <Link to="/groups" className="text-lg font-semibold text-accent">
          Singil
        </Link>
        <div className="flex h-full items-center gap-3 self-center">
          {me?.is_admin && (
            <Link to="/admin" className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold text-accent">
              Admin
            </Link>
          )}
          <NotificationBell />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
