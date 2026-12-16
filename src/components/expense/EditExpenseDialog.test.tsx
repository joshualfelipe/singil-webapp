import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EditExpenseDialog } from "./EditExpenseDialog";

const get = vi.fn();
const patch = vi.fn();
vi.mock("@/api/client", () => ({
  api: { GET: (...args: unknown[]) => get(...args), PATCH: (...args: unknown[]) => patch(...args) },
}));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

const members = [
  { user_id: "me", name: "Maya Kho", avatar_url: null },
  { user_id: "ana", name: "Ana Cruz", avatar_url: null },
];

const expense = {
  id: "e1",
  group_id: "g1",
  description: "Seafood dinner",
  amount_centavos: 640000,
  paid_by: "me",
  expense_date: "2026-12-12",
  split_type: "equal",
  note: null,
  created_by: "me",
  created_at: "2026-12-12T10:00:00+00:00",
  updated_at: "2026-12-12T10:00:00+00:00",
  splits: [
    { user_id: "me", share_centavos: 320000 },
    { user_id: "ana", share_centavos: 320000 },
  ],
};

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
});
afterEach(() => {
  cleanup();
  get.mockReset();
  patch.mockReset();
});

function renderDialog(url = "/groups/g1?modal=edit-expense&expense=e1") {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <EditExpenseDialog members={members} meId="me" />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const ok = (data: unknown) => ({ data, response: new Response(null, { status: 200 }) });
const saveButton = () => screen.getByRole("button", { name: "Save changes" }) as HTMLButtonElement;

describe("EditExpenseDialog", () => {
  it("renders nothing unless the URL asks for an expense", () => {
    renderDialog("/groups/g1?modal=edit-expense");

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(get).not.toHaveBeenCalled();
  });

  it("loads the expense into the form and saves only after a change", async () => {
    get.mockResolvedValue(ok(expense));
    patch.mockResolvedValue(ok({ item: expense, overview: { members, my_net_centavos: 0 } }));
    renderDialog();

    const description = (await screen.findByLabelText("Description")) as HTMLInputElement;
    expect(description.value).toBe("Seafood dinner");
    expect((screen.getByLabelText("Amount") as HTMLInputElement).value).toBe("6400.00");
    expect(saveButton().disabled).toBe(true);

    fireEvent.change(description, { target: { value: "Seafood feast" } });
    await waitFor(() => expect(saveButton().disabled).toBe(false));
    fireEvent.click(saveButton());

    await waitFor(() => expect(patch).toHaveBeenCalledTimes(1));
    const [path, options] = patch.mock.calls[0];
    expect(path).toBe("/api/v1/expenses/{expense_id}");
    expect(options.params).toEqual({ path: { expense_id: "e1" } });
    expect(options.body).toMatchObject({
      description: "Seafood feast",
      amount_centavos: 640000,
      split_type: "equal",
      expected_updated_at: "2026-12-12T10:00:00+00:00",
    });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("explains a conflict and reloads the latest version", async () => {
    get.mockResolvedValue(ok(expense));
    patch.mockResolvedValue({
      error: { error: { code: "CONFLICT", message: "stale" } },
      response: new Response(null, { status: 409 }),
    });
    renderDialog();

    fireEvent.change(await screen.findByLabelText("Description"), { target: { value: "Changed" } });
    await waitFor(() => expect(saveButton().disabled).toBe(false));
    fireEvent.click(saveButton());

    expect((await screen.findByRole("alert")).textContent).toBe("Someone just changed this. Reload to see the latest");
    fireEvent.click(screen.getByRole("button", { name: "Reload latest" }));
    await waitFor(() => expect(get).toHaveBeenCalledTimes(2));
  });

  it("shows an error card with the spec text when the expense is gone", async () => {
    get.mockResolvedValue({
      error: { error: { code: "NOT_FOUND", message: "x" } },
      response: new Response(null, { status: 404 }),
    });
    renderDialog();

    expect((await screen.findByRole("alert")).textContent).toContain("This item no longer exists");
  });
});
