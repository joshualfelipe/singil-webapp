import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SessionContext } from "@/lib/session-context";
import GroupPage from "./GroupPage";

const get = vi.fn();
vi.mock("@/api/client", () => ({ api: { GET: (...args: unknown[]) => get(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));

afterEach(cleanup);

const ME = "me";
const members = [
  { user_id: ME, name: "Maya Kho", avatar_url: null },
  { user_id: "ana", name: "Ana Cruz", avatar_url: null },
  { user_id: "rui", name: "Rui Diaz", avatar_url: null },
];

function overview(overrides: object = {}) {
  return {
    data: {
      group: { id: "g1", name: "Boracay Trip", currency: "PHP", created_by: ME, version: 3, created_at: "2026-12-01T00:00:00Z" },
      members,
      my_net_centavos: -187500,
      my_balances: [
        { user_id: "ana", balance_centavos: 17500 },
        { user_id: "rui", balance_centavos: -365000 },
      ],
      suggested_payments: [],
      history: [
        {
          type: "expense",
          id: "e1",
          description: "Seafood dinner",
          amount_centavos: 640000,
          paid_by: ME,
          expense_date: "2026-12-12",
          split_type: "equal",
          note: "Jonas Grill",
          my_share_centavos: 160000,
          created_at: "2026-12-12T10:00:00Z",
          updated_at: "2026-12-12T10:00:00Z",
        },
      ],
      settled_count: 3,
      next_cursor: null,
      ...overrides,
    },
    response: new Response(null, { status: 200 }),
  };
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <SessionContext.Provider value={{ session: { user: { id: ME } } as never, loading: false }}>
        <MemoryRouter initialEntries={["/groups/g1"]}>
          <Routes>
            <Route path="/groups/:groupId" element={<GroupPage />} />
          </Routes>
        </MemoryRouter>
      </SessionContext.Provider>
    </QueryClientProvider>,
  );
  return client;
}

describe("GroupPage", () => {
  it("loads the whole screen with one request and words every balance", async () => {
    get.mockResolvedValue(overview());
    renderPage();

    expect(await screen.findByText("Boracay Trip")).toBeTruthy();
    expect(get).toHaveBeenCalledTimes(1);
    expect(get).toHaveBeenCalledWith("/api/v1/groups/{group_id}/overview", {
      params: { path: { group_id: "g1" } },
      cache: "no-cache",
    });
    expect(screen.getByText(/3 members/).textContent).toContain("PHP");
    expect(screen.getByText("You owe ₱1,875.00")).toBeTruthy();
    expect(screen.getByText("owes you ₱175.00")).toBeTruthy();
    expect(screen.getByText("you owe ₱3,650.00")).toBeTruthy();
    expect(screen.getByText("Seafood dinner")).toBeTruthy();
    expect(screen.getByText(/You paid ₱6,400.00/)).toBeTruthy();
    expect(screen.getByText("you lent ₱4,800.00")).toBeTruthy();
    expect(screen.getByText("“Jonas Grill”")).toBeTruthy();
    expect(screen.getByText("Settled (3)")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Rename group" })).toBeTruthy();
  });

  it("shows the empty state for a group with no expenses", async () => {
    get.mockResolvedValue(overview({ history: [], settled_count: 0, my_net_centavos: 0, my_balances: [] }));
    renderPage();

    expect(await screen.findByText("No expenses yet")).toBeTruthy();
    expect(screen.getByText("You’re all settled up")).toBeTruthy();
  });

  it("sends a forbidden user back to the groups list instead of offering a retry", async () => {
    get.mockResolvedValue({
      error: { error: { code: "NOT_A_MEMBER", message: "nope" } },
      response: new Response(null, { status: 403 }),
    });
    renderPage();

    expect((await screen.findByRole("alert")).textContent).toContain("You don’t have access to this group");
    expect(screen.getByRole("link", { name: "Back to groups" }).getAttribute("href")).toBe("/groups");
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });

  it("says the group no longer exists on a 404", async () => {
    get.mockResolvedValue({
      error: { error: { code: "NOT_FOUND", message: "gone" } },
      response: new Response(null, { status: 404 }),
    });
    renderPage();

    expect((await screen.findByRole("alert")).textContent).toContain("This group no longer exists");
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });

  it("still offers Try again for a server error", async () => {
    get.mockResolvedValue({
      error: { error: { code: "INTERNAL", message: "boom" } },
      response: new Response(null, { status: 500 }),
    });
    renderPage();

    expect(await screen.findByRole("button", { name: "Try again" })).toBeTruthy();
  });

  it("replaces the dashboard with the no-access screen when I am removed while it is open", async () => {
    get.mockResolvedValueOnce(overview());
    const client = renderPage();
    expect(await screen.findByText("Boracay Trip")).toBeTruthy();

    get.mockResolvedValue({
      error: { error: { code: "NOT_A_MEMBER", message: "nope" } },
      response: new Response(null, { status: 403 }),
    });
    await act(() => client.refetchQueries({ queryKey: ["group", "g1", "overview"] }));

    expect((await screen.findByRole("alert")).textContent).toContain("You don’t have access to this group");
    expect(screen.getByRole("link", { name: "Back to groups" })).toBeTruthy();
    expect(screen.queryByText("Boracay Trip")).toBeNull();
    expect(screen.queryByText("Seafood dinner")).toBeNull();
  });
});
