import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SettledCard } from "./SettledCard";

const get = vi.fn();
vi.mock("@/api/client", () => ({ api: { GET: (...args: unknown[]) => get(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));

afterEach(() => {
  cleanup();
  get.mockReset();
});

const ME = "me";
const members = [
  { user_id: ME, name: "Maya Kho", avatar_url: null },
  { user_id: "ana", name: "Ana Cruz", avatar_url: null },
];

function expense(id: string, description: string) {
  return {
    type: "expense",
    id,
    description,
    amount_centavos: 100000,
    paid_by: "ana",
    expense_date: "2026-12-01",
    split_type: "equal",
    note: null,
    my_share_centavos: 50000,
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-01T10:00:00Z",
  };
}

const payment = {
  type: "settlement",
  id: "s1",
  from_user: ME,
  to_user: "ana",
  amount_centavos: 50000,
  settled_on: "2026-12-02",
  created_by: ME,
  created_at: "2026-12-02T10:00:00Z",
};

const ok = (data: unknown) => ({ data, response: new Response(null, { status: 200 }) });

function renderCard() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <SettledCard groupId="g1" members={members} meId={ME} />
    </QueryClientProvider>,
  );
}

describe("SettledCard", () => {
  it("lists settled expenses and payments read-only with a Settled badge", async () => {
    get.mockResolvedValue(ok({ items: [expense("e1", "Lunch"), payment], next_cursor: null }));
    renderCard();

    expect(await screen.findByText("Lunch")).toBeTruthy();
    expect(screen.getByText("Payment")).toBeTruthy();
    expect(screen.getAllByText("Settled")).toHaveLength(2);
    expect(screen.queryByRole("button")).toBeNull();
    expect(get).toHaveBeenCalledWith("/api/v1/groups/{group_id}/history", {
      params: { path: { group_id: "g1" }, query: { view: "settled", cursor: undefined } },
    });
  });

  it("names a payer who has left the group instead of showing Someone", async () => {
    const ben = { user_id: "ben", name: "Ben Lim", avatar_url: null };
    get.mockResolvedValue(ok({ items: [{ ...expense("e1", "Lunch"), paid_by: "ben" }], next_cursor: null, former_members: [ben] }));
    renderCard();

    expect(await screen.findByText(/Ben Lim paid/)).toBeTruthy();
    expect(screen.queryByText(/Someone/)).toBeNull();
  });

  it("loads the next page with the cursor", async () => {
    get
      .mockResolvedValueOnce(ok({ items: [expense("e1", "Lunch")], next_cursor: "c1" }))
      .mockResolvedValueOnce(ok({ items: [expense("e2", "Taxi")], next_cursor: null }));
    renderCard();
    fireEvent.click(await screen.findByRole("button", { name: "Load more" }));

    expect(await screen.findByText("Taxi")).toBeTruthy();
    expect(get).toHaveBeenLastCalledWith("/api/v1/groups/{group_id}/history", {
      params: { path: { group_id: "g1" }, query: { view: "settled", cursor: "c1" } },
    });
    await waitFor(() => expect(screen.queryByRole("button", { name: "Load more" })).toBeNull());
  });

  it("says so when nothing is settled", async () => {
    get.mockResolvedValue(ok({ items: [], next_cursor: null }));
    renderCard();

    expect(await screen.findByText("Nothing is settled yet.")).toBeTruthy();
  });
});
