import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { NavLink, useMatch } from "react-router";
import type { components } from "@/api/schema";
import { GroupMenu } from "@/components/groups/GroupMenu";
import { NewGroupDialog } from "@/components/groups/NewGroupDialog";
import { Button } from "@/components/ui/button";
import { useModalParam } from "@/hooks/useModalParam";
import { useMe } from "@/hooks/useMe";
import { describeBalance, moneyIn } from "@/lib/money";
import { TONE_CLASS } from "@/lib/tone";

type Group = components["schemas"]["GroupSummary"];

function SidebarGroup({ group }: { group: Group }) {
  const balance = describeBalance(group.my_net_centavos, moneyIn(group.currency));
  const selected = useMatch(`/groups/${group.id}/*`) !== null;

  // The row carries the highlight so the "..." is part of it
  return (
    <li className={`flex items-center rounded-lg hover:bg-muted ${selected ? "bg-muted" : ""}`}>
      <NavLink
        to={`/groups/${group.id}`}
        className="block min-h-11 min-w-0 flex-1 rounded-lg px-2 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="block truncate font-semibold">{group.name}</span>
        <span className={`block truncate text-xs font-semibold ${TONE_CLASS[balance.tone]}`}>{balance.label}</span>
      </NavLink>
      <GroupMenu group={group} />
    </li>
  );
}

// Desktop only: jump between your groups without going back to the list
export function GroupSidebar() {
  const { data: me } = useMe();
  const { open } = useModalParam();
  const [showHidden, setShowHidden] = useState(false);
  const visible = me?.groups.filter((group) => !group.hidden) ?? [];
  const hidden = me?.groups.filter((group) => group.hidden) ?? [];

  return (
    <nav
      aria-label="Your groups"
      className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 flex-col gap-3 overflow-y-auto border-r border-line bg-card p-4 min-[900px]:flex"
    >
      <h2 className="px-2 text-[13px] font-semibold text-muted-foreground">Your groups</h2>
      <ul className="grid gap-1">
        {visible.map((group) => (
          <SidebarGroup key={group.id} group={group} />
        ))}
      </ul>
      {hidden.length > 0 && (
        <section aria-label="Hidden groups">
          <button
            type="button"
            aria-expanded={showHidden}
            onClick={() => setShowHidden(!showHidden)}
            className="flex min-h-9 w-full items-center justify-between rounded-lg px-2 text-[13px] font-semibold text-muted-foreground hover:bg-muted"
          >
            Hidden groups ({hidden.length})
            <ChevronDown className={`size-4 transition-transform ${showHidden ? "rotate-180" : ""}`} />
          </button>
          {showHidden && (
            <ul className="mt-1 grid gap-1">
              {hidden.map((group) => (
                <SidebarGroup key={group.id} group={group} />
              ))}
            </ul>
          )}
        </section>
      )}
      <Button variant="outline" className="mt-auto h-11" onClick={() => open("new-group")}>
        New group
      </Button>
      <NewGroupDialog />
    </nav>
  );
}
