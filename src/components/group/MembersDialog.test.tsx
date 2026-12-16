import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MembersDialog } from "./MembersDialog";

const post = vi.fn();
vi.mock("@/api/client", () => ({ api: { POST: (...args: unknown[]) => post(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));

const NEUTRAL = "If that email has a Singil account, they are now in the group.";
const members = [
  { user_id: "me", name: "Maya Kho", avatar_url: null },
  { user_id: "ana", name: "Ana Cruz", avatar_url: null },
  { user_id: "rui", name: "Rui Diaz", avatar_url: null },
];
const balances = [
  { user_id: "ana", balance_centavos: 17500 },
  { user_id: "rui", balance_centavos: -365000 },
];

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
});
afterEach(() => {
  cleanup();
  post.mockReset();
});

function renderDialog(url = "/groups/g1?modal=members") {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <MembersDialog groupId="g1" members={members} balances={balances} meId="me" />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const addButton = () => screen.getByRole("button", { name: "Add person" }) as HTMLButtonElement;
const emailField = () => screen.getByLabelText("Add by email") as HTMLInputElement;

describe("MembersDialog", () => {
  it("renders nothing unless ?modal=members is in the URL", () => {
    renderDialog("/groups/g1");

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("lists everyone with their balance with you, in words", () => {
    renderDialog();

    expect(screen.getByText("People in this group (3)")).toBeTruthy();
    expect(screen.getByText("Maya Kho (you)")).toBeTruthy();
    expect(screen.getByText("owes you ₱175.00")).toBeTruthy();
    expect(screen.getByText("you owe ₱3,650.00")).toBeTruthy();
  });

  it("only enables Add person for a plausible email", () => {
    renderDialog();
    expect(addButton().disabled).toBe(true);

    fireEvent.change(emailField(), { target: { value: "not-an-email" } });
    expect(addButton().disabled).toBe(true);

    fireEvent.change(emailField(), { target: { value: "lea@example.com" } });
    expect(addButton().disabled).toBe(false);
  });

  it("adds by email, shows the neutral message and clears the field", async () => {
    post.mockResolvedValue({
      data: { item: { message: NEUTRAL }, overview: { members, my_net_centavos: 0 } },
      response: new Response(null, { status: 200 }),
    });
    renderDialog();
    fireEvent.change(emailField(), { target: { value: " lea@example.com " } });
    fireEvent.click(addButton());

    await waitFor(() =>
      expect(post).toHaveBeenCalledWith("/api/v1/groups/{group_id}/members", {
        params: { path: { group_id: "g1" } },
        body: { email: "lea@example.com" },
      }),
    );
    expect((await screen.findByRole("status")).textContent).toBe(NEUTRAL);
    expect(emailField().value).toBe("");
  });

  it("shows the server error under the field", async () => {
    post.mockResolvedValue({
      error: { error: { code: "NOT_A_MEMBER", message: "You're not a member of this group" } },
      response: new Response(null, { status: 403 }),
    });
    renderDialog();
    fireEvent.change(emailField(), { target: { value: "lea@example.com" } });
    fireEvent.click(addButton());

    expect((await screen.findByRole("alert")).textContent).toContain("not a member");
  });
});
