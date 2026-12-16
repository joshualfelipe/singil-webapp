import type { QueryClient } from "@tanstack/react-query";
import type { components } from "@/api/schema";
import { groupOverviewKey } from "@/hooks/useGroupOverview";
import { ME_KEY } from "@/hooks/useMe";

type Overview = components["schemas"]["GroupOverviewResponse"];
type Me = components["schemas"]["MeResponse"];

// Every mutation returns the fresh overview, so the screen updates with no follow-up request (spec 7.3)
export function applyOverview(queryClient: QueryClient, groupId: string, overview: Overview) {
  queryClient.setQueryData(groupOverviewKey(groupId), overview);
  queryClient.setQueryData<Me>(ME_KEY, (me) => me && withGroupNet(me, groupId, overview));
}

function withGroupNet(me: Me, groupId: string, overview: Overview): Me {
  const groups = me.groups.map((group) =>
    group.id === groupId
      ? { ...group, my_net_centavos: overview.my_net_centavos, member_count: overview.members.length }
      : group,
  );
  return { ...me, groups };
}
