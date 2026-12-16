import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DeleteGroupDialog } from "./DeleteGroupDialog";

const del = vi.fn();
vi.mock("@/api/client", () => ({ api: { DELETE: (...args: unknown[]) => del(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
});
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
      <MemoryRouter initialEntries={["/groups"]}>
        <DeleteGroupDialog groupId="g1" groupName="Boracay Trip" onClose={vi.fn()} />
        <LocationProbe />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const typeName = (text: string) => fireEvent.change(screen.getByLabelText("Type the group name to confirm"), { target: { value: text } });
const confirmButton = () => screen.getByRole("button", { name: "Delete group" }) as HTMLButtonElement;

describe("DeleteGroupDialog", () => {
  it("needs the group name typed before it can delete", () => {
    renderDialog();
    expect(confirmButton().disabled).toBe(true);

    typeName("boracay");
    expect(confirmButton().disabled).toBe(true);
    typeName("Boracay Trip");
    expect(confirmButton().disabled).toBe(false);
  });

  it("deletes and goes to the groups list", async () => {
    del.mockResolvedValue({ data: { item: { message: "Group deleted." } }, response: new Response(null, { status: 200 }) });
    renderDialog();
    typeName("Boracay Trip");
    fireEvent.click(confirmButton());

    await waitFor(() => expect(del).toHaveBeenCalledWith("/api/v1/groups/{group_id}", { params: { path: { group_id: "g1" } } }));
    expect(screen.getByTestId("where").textContent).toBe("/groups");
  });

  it("warns to settle up first and links to the group's Settle up", async () => {
    del.mockResolvedValue({
      error: { error: { code: "BALANCE_NOT_ZERO", message: "x" } },
      response: new Response(null, { status: 409 }),
    });
    renderDialog();
    typeName("Boracay Trip");
    fireEvent.click(confirmButton());

    expect((await screen.findByRole("alert")).textContent).toContain("Everyone must be settled up");
    fireEvent.click(screen.getByRole("button", { name: "Settle up" }));
    expect(screen.getByTestId("where").textContent).toBe("/groups/g1?modal=settle");
  });
});
