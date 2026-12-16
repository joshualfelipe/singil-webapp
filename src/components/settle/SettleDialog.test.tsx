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
  { user_id: "lea", name: "Lea Tan", avatar_url: null },
];
// Ana owes me 175; I owe Rui 3,650 and Lea 50
const balances = [
  { user_id: "ana", balance_centavos: 17500 },
  { user_id: "rui", balance_centavos: -365000 },
  { user_id: "lea", balance_centavos: -5000 },
];

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
});
afterEach(() => {
  cleanup();
  post.mockReset();
  toast.mockReset();
});

function renderDialog(url = "/groups/g1?modal=settle") {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <SettleDialog groupId="g1" members={members} balances={balances} meId={ME} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const record = () => screen.getByRole("button", { name: "Record payment" }) as HTMLButtonElement;
const person = () => screen.getByLabelText("Settle with") as HTMLSelectElement;

const amount = () => screen.getByLabelText(/^Amount you/) as HTMLInputElement;
const ok = (id: string) => ({
  data: { item: { id, group_id: "g1" }, overview: { members, my_net_centavos: 0 } },
  response: new Response(null, { status: 200 }),
});
const URL = "/api/v1/groups/{group_id}/settlements";

describe("SettleDialog", () => {
  it("lists people with an open balance either way and fills the biggest", () => {
    renderDialog();

    expect(Array.from(person().options).map((o) => o.textContent)).toEqual([
      "Rui Diaz · you owe ₱3,650.00",
      "Ana Cruz · owes you ₱175.00",
      "Lea Tan · you owe ₱50.00",
    ]);
    expect(person().value).toBe("rui");
    expect(amount().value).toBe("3650.00");
    expect(screen.queryByText(/Custom|Suggested/)).toBeNull();
  });

  it("starts on the person named in ?with=", () => {
    renderDialog("/groups/g1?modal=settle&with=lea");

    expect(person().value).toBe("lea");
    expect(amount().value).toBe("50.00");
  });

  it("fills the total owed when another person is picked", () => {
    renderDialog();
    fireEvent.change(person(), { target: { value: "lea" } });

    expect(amount().value).toBe("50.00");
  });

  it("settles everything owed with the amount on screen and offers Undo", async () => {
    post.mockResolvedValue(ok("s1"));
    renderDialog();
    fireEvent.click(record());

    await waitFor(() =>
      expect(post).toHaveBeenCalledWith(URL, {
        params: { path: { group_id: "g1" }, header: { "idempotency-key": expect.any(String) } },
        body: { with_user: "rui", settle_all: true, expected_amount_centavos: 365000 },
      }),
    );
    await waitFor(() => expect(toast).toHaveBeenCalled());
    const [message, options] = toast.mock.calls[0];
    expect(message).toBe("Payment recorded");
    expect(options.duration).toBe(6000);
    expect(options.action.label).toBe("Undo");
  });

  it("records a partial payment with the Manila date", async () => {
    post.mockResolvedValue(ok("s2"));
    renderDialog();
    fireEvent.change(amount(), { target: { value: "1000" } });
    fireEvent.click(record());

    await waitFor(() =>
      expect(post).toHaveBeenCalledWith(URL, {
        params: { path: { group_id: "g1" }, header: { "idempotency-key": expect.any(String) } },
        body: { from_user: ME, to_user: "rui", amount_centavos: 100000, settled_on: "2026-12-16" },
      }),
    );
  });

  it("lets me record a payment I received, in full or in part", async () => {
    post.mockResolvedValue(ok("s3"));
    renderDialog();
    fireEvent.change(person(), { target: { value: "ana" } });
    expect(amount().value).toBe("175.00");
    expect(screen.getByLabelText("Amount you received")).toBeTruthy();
    fireEvent.change(amount(), { target: { value: "100" } });
    fireEvent.click(record());

    await waitFor(() =>
      expect(post).toHaveBeenCalledWith(URL, {
        params: { path: { group_id: "g1" }, header: { "idempotency-key": expect.any(String) } },
        body: { from_user: "ana", to_user: ME, amount_centavos: 10000, settled_on: "2026-12-16" },
      }),
    );
  });

  it("settles a full received balance with settle-all", async () => {
    post.mockResolvedValue(ok("s4"));
    renderDialog();
    fireEvent.change(person(), { target: { value: "ana" } });
    fireEvent.click(record());

    await waitFor(() =>
      expect(post).toHaveBeenCalledWith(URL, {
        params: { path: { group_id: "g1" }, header: { "idempotency-key": expect.any(String) } },
        body: { with_user: "ana", settle_all: true, expected_amount_centavos: 17500 },
      }),
    );
  });

  it("blocks an empty amount or one above what is owed", () => {
    renderDialog();
    fireEvent.change(amount(), { target: { value: "" } });
    expect(record().disabled).toBe(true);

    fireEvent.change(amount(), { target: { value: "3650.01" } });
    expect(screen.getByRole("status").textContent).toBe("That is more than the open balance.");
    expect(record().disabled).toBe(true);
  });

  it("says so when I owe nobody", () => {
    cleanup();
    const client = new QueryClient();
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={["/groups/g1?modal=settle"]}>
          <SettleDialog groupId="g1" members={members} balances={[]} meId={ME} />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByText("Nothing to settle. Everyone in this group is settled up with you.")).toBeTruthy();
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

  it("asks the user to review the new amount when the balance changed", async () => {
    post.mockResolvedValue({
      error: { error: { code: "BALANCE_CHANGED", message: "The balance changed" } },
      response: new Response(null, { status: 409 }),
    });
    renderDialog();
    fireEvent.click(record());

    expect((await screen.findByRole("alert")).textContent).toBe("The balance changed. Review the new amount");
  });
});
