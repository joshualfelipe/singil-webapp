import type { QueryClient } from "@tanstack/react-query";
import type { components } from "@/api/schema";
import { adminKey, groupOverviewKey } from "@/hooks/useGroupOverview";
import { ME_KEY } from "@/hooks/useMe";

type Overview = components["schemas"]["GroupOverviewResponse"];
type Me = components["schemas"]["MeResponse"];
type Group = components["schemas"]["GroupResponse"];

// Every mutation returns the fresh overview, so the screen updates with no follow-up request (spec 7.3)
export function applyOverview(queryClient: QueryClient, groupId: string, overview: Overview) {
  queryClient.setQueryData(groupOverviewKey(groupId), overview);
  queryClient.setQueryData<Me>(ME_KEY, (me) => me && withGroupNet(me, groupId, overview));
  // An admin's screens (ledger, viewing as a member) are separate copies; reload them
  queryClient.invalidateQueries({ queryKey: adminKey(groupId) });
}

function withGroupNet(me: Me, groupId: string, overview: Overview): Me {
  const groups = me.groups.map((group) =>
    group.id === groupId
      ? {
          ...group,
          name: overview.group.name,
          currency: overview.group.currency,
          my_net_centavos: overview.my_net_centavos,
          member_count: overview.members.length,
          hidden: false, // any change is new activity, which brings a hidden group back
        }
      : group,
  );
  return { ...me, groups };
}

// A new group goes to the top of the groups list (newest first) and its overview is cached
export function applyCreatedGroup(queryClient: QueryClient, group: Group, overview: Overview) {
  queryClient.setQueryData(groupOverviewKey(group.id), overview);
  queryClient.setQueryData<Me>(ME_KEY, (me) => me && withNewGroup(me, group, overview));
}

function withNewGroup(me: Me, group: Group, overview: Overview): Me {
  const summary = {
    id: group.id,
    name: group.name,
    created_by: group.created_by,
    currency: group.currency,
    member_count: overview.members.length,
    my_net_centavos: overview.my_net_centavos,
    hidden: false,
  };
  return { ...me, groups: [summary, ...me.groups.filter((existing) => existing.id !== group.id)] };
}
