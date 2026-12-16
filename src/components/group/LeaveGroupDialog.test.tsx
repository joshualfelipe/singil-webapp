import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LeaveGroupDialog } from "./LeaveGroupDialog";

const del = vi.fn();
vi.mock("@/api/client", () => ({ api: { DELETE: (...args: unknown[]) => del(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

afterEach(() => {
  cleanup();
  del.mockReset();
});

function LocationProbe() {
  const { pathname, search } = useLocation();
  return <output data-testid="where">{pathname + search}</output>;
}

function renderDialog() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/groups/g1"]}>
        <LeaveGroupDialog groupId="g1" groupName="Boracay Trip" onClose={vi.fn()} />
        <LocationProbe />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const leave = () => fireEvent.click(screen.getByRole("button", { name: "Leave group" }));

describe("LeaveGroupDialog", () => {
  it("leaves and goes back to the groups list", async () => {
    del.mockResolvedValue({ data: { item: { message: "You left the group." } }, response: new Response(null, { status: 200 }) });
    renderDialog();
    leave();

    await waitFor(() => expect(del).toHaveBeenCalledWith("/api/v1/groups/{group_id}/members/me", { params: { path: { group_id: "g1" } } }));
    await waitFor(() => expect(screen.getByTestId("where").textContent).toBe("/groups"));
  });

  it("asks to settle up first when the balance is not zero", async () => {
    del.mockResolvedValue({
      error: { error: { code: "BALANCE_NOT_ZERO", message: "x" } },
      response: new Response(null, { status: 409 }),
    });
    renderDialog();
    leave();

    expect((await screen.findByRole("alert")).textContent).toContain("Settle up first");
    fireEvent.click(screen.getByRole("button", { name: "Settle up" }));
    expect(screen.getByTestId("where").textContent).toBe("/groups/g1?modal=settle");
  });
});
