import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import type { components } from "@/api/schema";
import { applyOverview } from "./applyOverview";
import { groupOverviewKey } from "./useGroupOverview";
import { ME_KEY } from "./useMe";

vi.mock("@/api/client", () => ({ api: {} }));

type Overview = components["schemas"]["GroupOverviewResponse"];

const overview = {
  members: [{}, {}, {}],
  my_net_centavos: -5000,
} as Overview;

describe("applyOverview", () => {
  it("writes the overview and the group's net into the caches", () => {
    const client = new QueryClient();
    client.setQueryData(ME_KEY, {
      id: "u1",
      groups: [
        { id: "g1", name: "Trip", member_count: 2, my_net_centavos: 0 },
        { id: "g2", name: "Flat", member_count: 4, my_net_centavos: 700 },
      ],
    });

    applyOverview(client, "g1", overview);

    expect(client.getQueryData(groupOverviewKey("g1"))).toBe(overview);
    const me = client.getQueryData<{ groups: object[] }>(ME_KEY);
    expect(me?.groups).toEqual([
      { id: "g1", name: "Trip", member_count: 3, my_net_centavos: -5000 },
      { id: "g2", name: "Flat", member_count: 4, my_net_centavos: 700 },
    ]);
  });

  it("leaves the groups list alone when it was never loaded", () => {
    const client = new QueryClient();

    applyOverview(client, "g1", overview);

    expect(client.getQueryData(ME_KEY)).toBeUndefined();
  });
});
