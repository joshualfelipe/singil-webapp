import { LogOut, UserRound } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { Link } from "react-router";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { useMe } from "@/hooks/useMe";
import { supabase } from "@/lib/supabase";

const ITEM_CLASS =
  "flex min-h-11 cursor-default items-center gap-3 rounded-lg px-3 text-sm outline-none select-none data-[highlighted]:bg-muted";

// The profile picture opens a small menu: Profile and Sign out
export function UserMenu() {
  const { data: me } = useMe();
  const name = me?.name ?? "";

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label="Account menu"
        className="size-11 shrink-0 flex items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ProfileAvatar name={name} avatarUrl={me?.avatar_url ?? null} small />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          className="z-50 w-64 rounded-card border border-line bg-card p-2 shadow-lg"
        >
          {me && (
            <div className="border-b border-line px-3 pt-1 pb-3">
              <p className="truncate font-semibold">{me.name}</p>
              <p className="truncate text-sm text-muted-foreground">{me.email}</p>
            </div>
          )}
          <DropdownMenu.Item asChild className={`${ITEM_CLASS} mt-2`}>
            <Link to="/profile">
              <UserRound className="size-4" />
              Profile
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item className={ITEM_CLASS} onSelect={() => supabase.auth.signOut()}>
            <LogOut className="size-4" />
            Sign out
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
