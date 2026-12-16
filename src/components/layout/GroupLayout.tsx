import { Outlet } from "react-router";
import { GroupSidebar } from "@/components/layout/GroupSidebar";

// Group pages: a sidebar of your groups on desktop, nothing extra on mobile
export function GroupLayout() {
  return (
    <div className="flex">
      <GroupSidebar />
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}
