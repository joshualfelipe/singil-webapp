import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ExpensesTab } from "./ExpensesTab";

const get = vi.fn();
vi.mock("@/api/client", () => ({ api: { GET: (...args: unknown[]) => get(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));

afterEach(() => {
  cleanup();
  get.mockReset();
});

const ME = "me";

function expense(id: string, description: string) {
  return {
    type: "expense",
    id,
    description,
    amount_centavos: 100000,
    paid_by: ME,
    expense_date: "2026-12-01",
    split_type: "equal",
    note: null,
    my_share_centavos: 50000,
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-01T10:00:00Z",
  };
}

const data = {
  group: { id: "g1", name: "Trip", created_by: ME, version: 4, created_at: "2026-12-01T00:00:00Z" },
  members: [{ user_id: ME, name: "Maya Kho", avatar_url: null }],
  my_net_centavos: 0,
  my_balances: [],
  suggested_payments: [],
  history: [expense("e1", "Dinner")],
  settled_count: 0,
  next_cursor: "first-cursor",
};

function renderTab(overview: Omit<typeof data, "next_cursor"> & { next_cursor: string | null } = data) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const noop = () => {};
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ExpensesTab groupId="g1" data={overview as never} meId={ME} onAddExpense={noop} onMembers={noop} onSettle={noop} onEditExpense={noop} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("ExpensesTab load more", () => {
  it("fetches the page after the overview's first page and appends it", async () => {
    get.mockResolvedValue({
      data: { items: [expense("e2", "Breakfast")], next_cursor: null },
      response: new Response(null, { status: 200 }),
    });
    renderTab();
    expect(get).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Load more" }));

    expect(await screen.findByText("Breakfast")).toBeTruthy();
    expect(screen.getByText("Dinner")).toBeTruthy();
    expect(get).toHaveBeenCalledWith("/api/v1/groups/{group_id}/history", {
      params: { path: { group_id: "g1" }, query: { view: "active", cursor: "first-cursor" } },
    });
    expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
  });

  it("shows no Load more button when the overview has the whole History", () => {
    renderTab({ ...data, next_cursor: null });

    expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
  });
});
