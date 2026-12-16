import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PaymentDialog } from "./PaymentDialog";

const del = vi.fn();
vi.mock("@/api/client", () => ({ api: { DELETE: (...args: unknown[]) => del(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
vi.mock("@/hooks/useOnline", () => ({ useOnline: () => true }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

afterEach(() => {
  cleanup();
  del.mockReset();
});

const item = { id: "s1", kind: "settlement", from_user: "me", to_user: "u2", amount_centavos: 5000, settled_on: "2026-12-16" } as never;
const members = [{ user_id: "me", name: "Ana" }, { user_id: "u2", name: "Ben" }] as never;

function renderDialog(onClose = vi.fn()) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <PaymentDialog item={item} members={members} meId="me" onClose={onClose} />
    </QueryClientProvider>,
  );
  return onClose;
}

describe("PaymentDialog", () => {
  it("shows the payment and undoes only after the Undo payment button", async () => {
    del.mockResolvedValue({ data: { item: { id: "s1", group_id: "g1" }, overview: { group: { id: "g1" } } }, response: { status: 200 } });
    const onClose = renderDialog();
    expect(screen.getByText("you paid ₱50.00")).toBeTruthy();
    expect(del).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Undo payment" }));

    await waitFor(() => expect(del).toHaveBeenCalledWith("/api/v1/settlements/{settlement_id}", { params: { path: { settlement_id: "s1" } } }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("closes without undoing", () => {
    const onClose = renderDialog();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(onClose).toHaveBeenCalled();
    expect(del).not.toHaveBeenCalled();
  });
});
