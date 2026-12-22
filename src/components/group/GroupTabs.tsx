import { NavLink } from "react-router";
import { groupBasePath, useViewAs } from "@/lib/viewAs";

const TAB = "flex-1 border-b-2 px-4 py-3 text-center font-semibold min-[900px]:flex-none";
const TAB_OFF = `${TAB} border-transparent text-muted-foreground`;
const TAB_ON = `${TAB} border-accent text-accent`;

type Props = { groupId: string; settledCount: number };

// Expenses, Activity and Settled are routes of the group page (spec 9)
export function GroupTabs({ groupId, settledCount }: Props) {
  const base = groupBasePath(groupId, useViewAs());
  const className = ({ isActive }: { isActive: boolean }) => (isActive ? TAB_ON : TAB_OFF);

  return (
    <nav aria-label="Group sections" className="flex gap-1 border-b border-line">
      <NavLink to={base} end className={className}>
        Expenses
      </NavLink>
      <NavLink to={`${base}/activity`} className={className}>
        Activity
      </NavLink>
      <NavLink to={`${base}/settled`} className={className}>
        Settled ({settledCount})
      </NavLink>
    </nav>
  );
}
