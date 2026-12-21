import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SessionContext } from "@/lib/session-context";
import GroupsPage from "./GroupsPage";

const get = vi.fn();
vi.mock("@/api/client", () => ({ api: { GET: (path: string) => get(path) } }));
vi.mock("@/lib/supabase", () => ({ supabase: { auth: { signOut: vi.fn() } } }));

afterEach(cleanup);

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <SessionContext.Provider value={{ session: null, loading: false }}>
        <MemoryRouter>
          <GroupsPage />
        </MemoryRouter>
      </SessionContext.Provider>
    </QueryClientProvider>,
  );
}

function meWith(groups: object[]) {
  return { data: { id: "u1", name: "Ana", groups }, response: new Response(null, { status: 200 }) };
}

describe("GroupsPage", () => {
  it("lists my groups with balances in words", async () => {
    get.mockResolvedValue(
      meWith([
        { id: "g1", name: "Boracay trip", currency: "PHP", member_count: 3, my_net_centavos: 150000 },
        { id: "g2", name: "Flat", currency: "PHP", member_count: 1, my_net_centavos: -2550 },
        { id: "g3", name: "Dinner", currency: "PHP", member_count: 2, my_net_centavos: 0 },
      ]),
    );
    renderPage();

    expect(await screen.findByText("Boracay trip")).toBeTruthy();
    expect(screen.getByText("3 members")).toBeTruthy();
    expect(screen.getByText("you are owed")).toBeTruthy();
    expect(screen.getAllByText("₱1,500.00")).toHaveLength(2);
    expect(screen.getByText("1 member")).toBeTruthy();
    expect(screen.getByText("you owe")).toBeTruthy();
    expect(screen.getAllByText("₱25.50")).toHaveLength(2);
    expect(screen.getByText("settled up")).toBeTruthy();
  });

  it("shows an empty state when there are no groups", async () => {
    get.mockResolvedValue(meWith([]));
    renderPage();

    expect(await screen.findByText("No groups yet")).toBeTruthy();
  });

  it("shows an error card with a retry button when loading fails", async () => {
    get.mockResolvedValue({
      error: { error: { code: "INTERNAL", message: "boom" } },
      response: new Response(null, { status: 500 }),
    });
    renderPage();

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  });
});
