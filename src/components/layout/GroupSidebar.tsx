import { Link, NavLink } from "react-router";
import { NewGroupDialog } from "@/components/groups/NewGroupDialog";
import { Button } from "@/components/ui/button";
import { useModalParam } from "@/hooks/useModalParam";
import { useMe } from "@/hooks/useMe";
import { describeBalance, moneyIn } from "@/lib/money";
import { TONE_CLASS } from "@/lib/tone";

// Desktop only: jump between your groups without going back to the list
export function GroupSidebar() {
  const { data: me } = useMe();
  const { open } = useModalParam();
  const hiddenCount = me?.groups.filter((group) => group.hidden).length ?? 0;

  return (
    <nav
      aria-label="Your groups"
      className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 flex-col gap-3 overflow-y-auto border-r border-line bg-card p-4 min-[900px]:flex"
    >
      <h2 className="px-2 text-[13px] font-semibold text-muted-foreground">Your groups</h2>
      <ul className="grid gap-1">
        {me?.groups.filter((group) => !group.hidden).map((group) => {
          const balance = describeBalance(group.my_net_centavos, moneyIn(group.currency));
          return (
            <li key={group.id}>
              <NavLink
                to={`/groups/${group.id}`}
                className={({ isActive }) =>
                  `block min-h-11 rounded-lg px-2 py-2 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 ${isActive ? "bg-muted" : ""}`
                }
              >
                <span className="block truncate font-semibold">{group.name}</span>
                <span className={`block truncate text-xs font-semibold ${TONE_CLASS[balance.tone]}`}>{balance.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
      {hiddenCount > 0 && (
        <Link to="/groups?hidden=1" className="px-2 text-xs font-semibold text-muted-foreground hover:underline">
          Hidden groups ({hiddenCount})
        </Link>
      )}
      <Button variant="outline" className="mt-auto h-11" onClick={() => open("new-group")}>
        New group
      </Button>
      <NewGroupDialog />
    </nav>
  );
}
