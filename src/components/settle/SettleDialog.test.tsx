import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SettleDialog } from "./SettleDialog";

const post = vi.fn();
vi.mock("@/api/client", () => ({ api: { POST: (...args: unknown[]) => post(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
vi.mock("@/lib/dates", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/dates")>()),
  todayInAppZone: () => "2026-12-16",
}));
const toast = vi.fn();
vi.mock("sonner", () => ({ toast: Object.assign((...args: unknown[]) => toast(...args), { success: vi.fn(), error: vi.fn() }) }));

const ME = "me";
const members = [
  { user_id: ME, name: "Maya Kho", avatar_url: null },
  { user_id: "ana", name: "Ana Cruz", avatar_url: null },
  { user_id: "rui", name: "Rui Diaz", avatar_url: null },
];
// Ana owes me 175; I owe Rui 3,650
const balances = [
  { user_id: "ana", balance_centavos: 17500 },
  { user_id: "rui", balance_centavos: -365000 },
];
const suggested = [{ from_user: ME, to_user: "rui", amount_centavos: 365000 }];

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
});
afterEach(() => {
  cleanup();
  post.mockReset();
  toast.mockReset();
});

function renderDialog() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/groups/g1?modal=settle"]}>
        <SettleDialog groupId="g1" members={members} balances={balances} suggested={suggested} meId={ME} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const record = () => screen.getByRole("button", { name: "Record payment" }) as HTMLButtonElement;
const person = () => screen.getByLabelText("Settle with") as HTMLSelectElement;

describe("SettleDialog", () => {
  it("starts with the biggest balance and its suggested payment", () => {
    renderDialog();

    expect(person().value).toBe("rui");
    expect(screen.getByText("Suggested: You pay Rui Diaz ₱3,650.00")).toBeTruthy();
    expect(screen.getByRole("button", { name: "You paid" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(/You paid Rui Diaz ₱3,650.00 on Dec 16, 2026/)).toBeTruthy();
  });

  it("records the suggested payment with the Manila date and offers Undo", async () => {
    post.mockResolvedValue({
      data: { item: { id: "s1", group_id: "g1" }, overview: { members, my_net_centavos: 0 } },
      response: new Response(null, { status: 200 }),
    });
    renderDialog();
    fireEvent.click(record());

    await waitFor(() =>
      expect(post).toHaveBeenCalledWith("/api/v1/groups/{group_id}/settlements", {
        params: { path: { group_id: "g1" } },
        body: { from_user: ME, to_user: "rui", amount_centavos: 365000, settled_on: "2026-12-16" },
      }),
    );
    await waitFor(() => expect(toast).toHaveBeenCalled());
    const [message, options] = toast.mock.calls[0];
    expect(message).toBe("Payment recorded");
    expect(options.duration).toBe(6000);
    expect(options.action.label).toBe("Undo");
  });

  it("records a custom payment received from someone", async () => {
    post.mockResolvedValue({
      data: { item: { id: "s2", group_id: "g1" }, overview: { members, my_net_centavos: 0 } },
      response: new Response(null, { status: 200 }),
    });
    renderDialog();
    fireEvent.change(person(), { target: { value: "ana" } });
    expect(record().disabled).toBe(true);
    expect(screen.getByRole("button", { name: "You received" }).getAttribute("aria-pressed")).toBe("true");

    fireEvent.change(screen.getByLabelText("Amount in pesos"), { target: { value: "100" } });
    expect(record().disabled).toBe(false);
    fireEvent.click(record());

    await waitFor(() =>
      expect(post).toHaveBeenCalledWith("/api/v1/groups/{group_id}/settlements", {
        params: { path: { group_id: "g1" } },
        body: { from_user: "ana", to_user: ME, amount_centavos: 10000, settled_on: "2026-12-16" },
      }),
    );
  });

  it("warns softly when the amount is more than what is owed but still allows it", () => {
    renderDialog();
    fireEvent.change(person(), { target: { value: "ana" } });
    fireEvent.change(screen.getByLabelText("Amount in pesos"), { target: { value: "500" } });

    expect(screen.getByRole("status").textContent).toContain("Ana Cruz only owes you ₱175.00");
    expect(record().disabled).toBe(false);
  });

  it("shows the server error under the form", async () => {
    post.mockResolvedValue({
      error: { error: { code: "NOT_INVOLVED", message: "You are not part of this payment" } },
      response: new Response(null, { status: 403 }),
    });
    renderDialog();
    fireEvent.click(record());

    expect((await screen.findByRole("alert")).textContent).toContain("not part of this payment");
  });
});
