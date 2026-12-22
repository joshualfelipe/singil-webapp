import { createContext, useContext } from "react";

// An admin looking at a group as one of its members. Outside the admin pages this is null.
export type ViewAs = { memberId: string } | null;

export const ViewAsContext = createContext<ViewAs>(null);

export const useViewAs = () => useContext(ViewAsContext);

// Where the group's tabs live: /groups/:id for members, /admin/groups/:id/as/:memberId for admins
export function groupBasePath(groupId: string, viewAs: ViewAs): string {
  return viewAs ? `/admin/groups/${groupId}/as/${viewAs.memberId}` : `/groups/${groupId}`;
}
