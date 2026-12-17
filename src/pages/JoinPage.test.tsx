import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import JoinPage from "./JoinPage";

const get = vi.fn();
const post = vi.fn();
vi.mock("@/api/client", () => ({
  api: {
    GET: (...args: unknown[]) => get(...args),
    POST: (...args: unknown[]) => post(...args),
  },
}));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

afterEach(() => {
  cleanup();
  get.mockReset();
  post.mockReset();
});

const ok = (data: unknown) => ({
  data,
  response: new Response(null, { status: 200 }),
});

function Where() {
  return <output data-testid="where">{useLocation().pathname}</output>;
}

function renderPage() {
  const client = new QueryClient();
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/join/abc"]}>
        <Routes>
          <Route path="/join/:token" element={<JoinPage />} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("JoinPage", () => {
  it("shows the group and joins it", async () => {
    get.mockResolvedValue(
      ok({
        group_name: "Boracay Trip",
        member_count: 3,
        already_member: false,
      }),
    );
    post.mockResolvedValue(ok({ group_id: "g1" }));
    renderPage();

    await screen.findByText("Join “Boracay Trip”?");
    fireEvent.click(screen.getByRole("button", { name: "Join group" }));

    await waitFor(() =>
      expect(screen.getByTestId("where").textContent).toBe("/groups/g1"),
    );
  });

  it("offers to open the group when I am already in it", async () => {
    get.mockResolvedValue(
      ok({ group_name: "Boracay Trip", member_count: 3, already_member: true }),
    );
    renderPage();

    expect(
      await screen.findByRole("button", { name: "Open group" }),
    ).toBeTruthy();
  });
});

describe("JoinPage with a bad link", () => {
  it("offers a way back to the dashboard", async () => {
    get.mockResolvedValue({
      error: { error: { code: "INVITE_NOT_FOUND", message: "x" } },
      response: new Response(null, { status: 404 }),
    });
    renderPage();

    expect(
      await screen.findByRole("button", { name: "Go back to dashboard" }),
    ).toBeTruthy();
  });
});
