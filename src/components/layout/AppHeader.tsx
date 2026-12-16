import { Link } from "react-router";
import { UserMenu } from "@/components/layout/UserMenu";

// The top bar on every signed-in page
export function AppHeader() {
  return (
    <header className="border-b border-line bg-card">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 min-[900px]:px-8">
        <Link to="/groups" className="text-lg font-semibold text-accent">
          Singil
        </Link>
        <UserMenu />
      </div>
    </header>
  );
}
