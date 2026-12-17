import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InviteLinkSection } from "./InviteLinkSection";

const post = vi.fn();
vi.mock("@/api/client", () => ({
  api: { POST: (...args: unknown[]) => post(...args) },
}));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

afterEach(() => {
  cleanup();
  post.mockReset();
});

function renderSection() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <InviteLinkSection groupId="g1" />
    </QueryClientProvider>,
  );
}

describe("InviteLinkSection", () => {
  it("copies the current link", async () => {
    post.mockResolvedValue({
      data: { token: "abc" },
      response: new Response(null, { status: 200 }),
    });
    renderSection();
    fireEvent.click(screen.getByRole("button", { name: "Copy invite link" }));

    await waitFor(() =>
      expect(post.mock.calls[0][0]).toBe("/api/v1/groups/{group_id}/invite"),
    );
  });

  it("resets with one click", async () => {
    post.mockResolvedValue({
      data: { token: "new" },
      response: new Response(null, { status: 200 }),
    });
    renderSection();
    fireEvent.click(screen.getByRole("button", { name: "Reset link" }));

    await waitFor(() =>
      expect(post.mock.calls[0][0]).toBe(
        "/api/v1/groups/{group_id}/invite/reset",
      ),
    );
  });
});
