import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TransferOwnershipDialog } from "./TransferOwnershipDialog";

const post = vi.fn();
vi.mock("@/api/client", () => ({ api: { POST: (...args: unknown[]) => post(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
vi.mock("@/hooks/useOnline", () => ({ useOnline: () => true }));

afterEach(() => {
  cleanup();
  post.mockReset();
});

const candidates = [
  { user_id: "ana", name: "Ana Cruz", avatar_url: null },
  { user_id: "ben", name: "Ben Reyes", avatar_url: null },
];

describe("TransferOwnershipDialog", () => {
  it("hands the group to the chosen person and closes", async () => {
    post.mockResolvedValue({
      data: { item: { created_by: "ben" }, overview: { group: { id: "g1" } } },
      response: { status: 200 },
    });
    const onClose = vi.fn();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <TransferOwnershipDialog groupId="g1" groupName="Trip" candidates={candidates} onClose={onClose} />
      </QueryClientProvider>,
    );

    fireEvent.change(screen.getByLabelText("New owner"), { target: { value: "ben" } });
    fireEvent.click(screen.getByRole("button", { name: "Transfer" }));

    await waitFor(() =>
      expect(post).toHaveBeenCalledWith("/api/v1/groups/{group_id}/transfer-ownership", {
        params: { path: { group_id: "g1" } },
        body: { new_owner_id: "ben" },
      }),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });
});
