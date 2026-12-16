import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActivityCard } from "./ActivityCard";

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

function entry(id: number, description: string) {
  return {
    id,
    action: "expense.created",
    actor: "ana",
    entity_id: null,
    before: null,
    after: { description, amount_centavos: 10000 },
    created_at: "2026-12-16T08:00:00Z",
  };
}

const ok = (data: unknown) => ({ data, response: new Response(null, { status: 200 }) });

function renderCard() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <ActivityCard groupId="g1" members={members} meId={ME} />
    </QueryClientProvider>,
  );
}

describe("ActivityCard", () => {
  it("lists entries with names resolved from the members", async () => {
    get.mockResolvedValue(ok({ items: [entry(2, "Lunch")], next_cursor: null }));
    renderCard();

    expect(await screen.findByText("Ana Cruz added “Lunch” (₱100.00)")).toBeTruthy();
    expect(get).toHaveBeenCalledWith("/api/v1/groups/{group_id}/activity", {
      params: { path: { group_id: "g1" }, query: { cursor: undefined } },
    });
  });

  it("pages with the cursor", async () => {
    get
      .mockResolvedValueOnce(ok({ items: [entry(2, "Lunch")], next_cursor: "c1" }))
      .mockResolvedValueOnce(ok({ items: [entry(1, "Taxi")], next_cursor: null }));
    renderCard();
    fireEvent.click(await screen.findByRole("button", { name: "Load more" }));

    expect(await screen.findByText("Ana Cruz added “Taxi” (₱100.00)")).toBeTruthy();
    expect(get).toHaveBeenLastCalledWith("/api/v1/groups/{group_id}/activity", {
      params: { path: { group_id: "g1" }, query: { cursor: "c1" } },
    });
    await waitFor(() => expect(screen.queryByRole("button", { name: "Load more" })).toBeNull());
  });

  it("says so when there is no activity", async () => {
    get.mockResolvedValue(ok({ items: [], next_cursor: null }));
    renderCard();

    expect(await screen.findByText("No activity yet.")).toBeTruthy();
  });
});
