import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UndoPaymentButton } from "./UndoPaymentButton";

const del = vi.fn();
vi.mock("@/api/client", () => ({ api: { DELETE: (...args: unknown[]) => del(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
vi.mock("@/hooks/useOnline", () => ({ useOnline: () => true }));

afterEach(() => {
  cleanup();
  del.mockReset();
});

describe("UndoPaymentButton", () => {
  it("undoes the payment it belongs to", async () => {
    del.mockResolvedValue({
      data: { item: { id: "s1", group_id: "g1" }, overview: { group: { id: "g1" } } },
      response: { status: 200 },
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <UndoPaymentButton settlementId="s1" />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));

    await waitFor(() =>
      expect(del).toHaveBeenCalledWith("/api/v1/settlements/{settlement_id}", {
        params: { path: { settlement_id: "s1" } },
      }),
    );
  });
});
