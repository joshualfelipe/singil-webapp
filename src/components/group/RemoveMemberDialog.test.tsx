import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RemoveMemberDialog } from "./RemoveMemberDialog";

const del = vi.fn();
vi.mock("@/api/client", () => ({ api: { DELETE: (...args: unknown[]) => del(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

afterEach(() => {
  cleanup();
  del.mockReset();
});

const member = { user_id: "u2", name: "Ben" } as never;

function LocationProbe() {
  const { pathname, search } = useLocation();
  return <output data-testid="where">{pathname + search}</output>;
}

function renderDialog(balanceWithMe: number, onClose = vi.fn()) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/groups/g1"]}>
        <RemoveMemberDialog groupId="g1" groupName="Boracay Trip" member={member} balanceWithMe={balanceWithMe} onClose={onClose} />
        <LocationProbe />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return onClose;
}

const remove = () => fireEvent.click(screen.getByRole("button", { name: "Remove" }));
const notZero = {
  error: { error: { code: "BALANCE_NOT_ZERO", message: "x" } },
  response: new Response(null, { status: 409 }),
};

describe("RemoveMemberDialog", () => {
  it("removes the member and closes", async () => {
    del.mockResolvedValue({ data: { item: { message: "Ben removed." }, overview: {} }, response: new Response(null, { status: 200 }) });
    const onClose = renderDialog(0);
    remove();

    await waitFor(() =>
      expect(del).toHaveBeenCalledWith("/api/v1/groups/{group_id}/members/{user_id}", { params: { path: { group_id: "g1", user_id: "u2" } } }),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("says who owes whom and links to Settle up with that person", async () => {
    del.mockResolvedValue(notZero);
    renderDialog(-2550);
    remove();

    expect((await screen.findByRole("alert")).textContent).toContain("You owe Ben ₱25.50");
    fireEvent.click(screen.getByRole("button", { name: "Settle up" }));
    expect(screen.getByTestId("where").textContent).toBe("/groups/g1?modal=settle&with=u2");
  });

  it("explains an open balance with someone else and offers no Settle up link", async () => {
    del.mockResolvedValue(notZero);
    renderDialog(0);
    remove();

    expect((await screen.findByRole("alert")).textContent).toContain("open balance with someone else");
    expect(screen.queryByRole("button", { name: "Settle up" })).toBeNull();
  });
});
