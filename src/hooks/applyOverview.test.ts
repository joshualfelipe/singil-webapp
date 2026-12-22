import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import type { components } from "@/api/schema";
import { applyCreatedGroup, applyOverview } from "./applyOverview";
import { groupOverviewKey } from "./useGroupOverview";
import { ME_KEY } from "./useMe";

vi.mock("@/api/client", () => ({ api: {} }));

type Overview = components["schemas"]["GroupOverviewResponse"];

const overview = {
  group: { name: "Trip", currency: "PHP" },
  members: [{}, {}, {}],
  my_net_centavos: -5000,
} as Overview;

describe("applyOverview", () => {
  it("writes the overview and the group's net into the caches", () => {
    const client = new QueryClient();
    client.setQueryData(ME_KEY, {
      id: "u1",
      groups: [
        { id: "g1", name: "Trip", currency: "PHP", member_count: 2, my_net_centavos: 0 },
        { id: "g2", name: "Flat", currency: "PHP", member_count: 4, my_net_centavos: 700 },
      ],
    });

    applyOverview(client, "g1", overview);

    expect(client.getQueryData(groupOverviewKey("g1"))).toBe(overview);
    const me = client.getQueryData<{ groups: object[] }>(ME_KEY);
    expect(me?.groups).toEqual([
      { id: "g1", name: "Trip", currency: "PHP", member_count: 3, my_net_centavos: -5000, hidden: false },
      { id: "g2", name: "Flat", currency: "PHP", member_count: 4, my_net_centavos: 700 },
    ]);
  });

  it("leaves the groups list alone when it was never loaded", () => {
    const client = new QueryClient();

    applyOverview(client, "g1", overview);

    expect(client.getQueryData(ME_KEY)).toBeUndefined();
  });
});

describe("applyCreatedGroup", () => {
  it("puts the new group at the top of the list and caches its overview", () => {
    const client = new QueryClient();
    client.setQueryData(ME_KEY, { id: "u1", groups: [{ id: "g1", name: "Trip", currency: "PHP", member_count: 2, my_net_centavos: 0 }] });
    const created = { id: "g2", name: "Flat" } as components["schemas"]["GroupResponse"];

    applyCreatedGroup(client, created, { members: [{}], my_net_centavos: 0 } as Overview);

    expect(client.getQueryData(groupOverviewKey("g2"))).toBeDefined();
    const me = client.getQueryData<{ groups: { id: string; member_count: number }[] }>(ME_KEY);
    expect(me?.groups.map((group) => group.id)).toEqual(["g2", "g1"]);
    expect(me?.groups[0].member_count).toBe(1);
  });
});
