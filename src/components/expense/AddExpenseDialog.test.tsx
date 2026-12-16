import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AddExpenseDialog } from "./AddExpenseDialog";

const post = vi.fn();
vi.mock("@/api/client", () => ({ api: { POST: (...args: unknown[]) => post(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

const members = [
  { user_id: "me", name: "Maya Kho", avatar_url: null },
  { user_id: "ana", name: "Ana Cruz", avatar_url: null },
];

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
});
afterEach(() => {
  cleanup();
  post.mockReset();
});

function renderDialog(url = "/groups/g1?modal=add-expense") {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <AddExpenseDialog groupId="g1" members={members} meId="me" />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

const saveButton = () => screen.getByRole("button", { name: "Save expense" }) as HTMLButtonElement;

describe("AddExpenseDialog", () => {
  it("renders nothing unless ?modal=add-expense is in the URL", () => {
    renderDialog("/groups/g1");

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keeps Save disabled until the form is valid", async () => {
    renderDialog();
    expect(saveButton().disabled).toBe(true);

    fill("Description", "Seafood dinner");
    fill("Amount", "6400");

    await waitFor(() => expect(saveButton().disabled).toBe(false));
  });

  it("formats the amount to two decimals on blur", () => {
    renderDialog();

    fill("Amount", "6,4a00.5");
    fireEvent.blur(screen.getByLabelText("Amount"));

    expect((screen.getByLabelText("Amount") as HTMLInputElement).value).toBe("6400.50");
  });

  it("posts integer centavos with an equal split between everyone", async () => {
    post.mockResolvedValue({
      data: { item: {}, overview: { members, my_net_centavos: 320000 } },
      response: new Response(null, { status: 201 }),
    });
    renderDialog();

    fill("Description", "Seafood dinner");
    fill("Amount", "6400");
    await waitFor(() => expect(saveButton().disabled).toBe(false));
    fireEvent.click(saveButton());

    await waitFor(() => expect(post).toHaveBeenCalledTimes(1));
    const [path, options] = post.mock.calls[0];
    expect(path).toBe("/api/v1/groups/{group_id}/expenses");
    expect(options.params).toEqual({ path: { group_id: "g1" }, header: { "idempotency-key": expect.any(String) } });
    expect(options.body).toMatchObject({
      description: "Seafood dinner",
      amount_centavos: 640000,
      paid_by: "me",
      split_type: "equal",
      participants: [{ user_id: "me" }, { user_id: "ana" }],
      note: null,
    });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("disables Save when nobody is in the split", async () => {
    renderDialog();
    fill("Description", "Taxi");
    fill("Amount", "100");
    await waitFor(() => expect(saveButton().disabled).toBe(false));

    fireEvent.click(screen.getByLabelText("Maya Kho"));
    fireEvent.click(screen.getByLabelText("Ana Cruz"));

    await waitFor(() => expect(saveButton().disabled).toBe(true));
    expect(screen.getByText("Pick at least one person")).toBeTruthy();
  });

  it("shows the API error and stays open", async () => {
    post.mockResolvedValue({
      error: { error: { code: "NOT_A_MEMBER", message: "You're not a member of this group" } },
      response: new Response(null, { status: 403 }),
    });
    renderDialog();
    fill("Description", "Taxi");
    fill("Amount", "100");
    await waitFor(() => expect(saveButton().disabled).toBe(false));

    fireEvent.click(saveButton());

    expect((await screen.findByRole("alert")).textContent).toBe("You’re not a member of this group");
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("keeps Save disabled until exact amounts add up to the total", async () => {
    post.mockResolvedValue({
      data: { item: {}, overview: { members, my_net_centavos: 0 } },
      response: new Response(null, { status: 201 }),
    });
    renderDialog();
    fill("Description", "Taxi");
    fill("Amount", "100");

    fireEvent.click(screen.getByRole("radio", { name: "Exact" }));
    fill("Maya Kho amount", "30");
    fill("Ana Cruz amount", "50");

    expect(await screen.findByText("₱80.00 of ₱100.00 assigned · ₱20.00 left")).toBeTruthy();
    expect(saveButton().disabled).toBe(true);

    fill("Ana Cruz amount", "70");
    await waitFor(() => expect(saveButton().disabled).toBe(false));
    fireEvent.click(saveButton());

    await waitFor(() => expect(post).toHaveBeenCalledTimes(1));
    expect(post.mock.calls[0][1].body).toMatchObject({
      split_type: "exact",
      participants: [
        { user_id: "me", value: 3000 },
        { user_id: "ana", value: 7000 },
      ],
    });
  });

  it("checks percents against 100 and shares against a positive weight", async () => {
    renderDialog();
    fill("Description", "Taxi");
    fill("Amount", "100");

    fireEvent.click(screen.getByRole("radio", { name: "%" }));
    fill("Maya Kho percent", "50");
    fill("Ana Cruz percent", "30");
    expect(await screen.findByText("80% of 100% assigned · 20% left")).toBeTruthy();
    fill("Ana Cruz percent", "50");
    await waitFor(() => expect(saveButton().disabled).toBe(false));

    fireEvent.click(screen.getByRole("radio", { name: "Shares" }));
    expect(await screen.findByText("2 shares in total")).toBeTruthy();
    expect((screen.getByLabelText("Maya Kho shares") as HTMLInputElement).value).toBe("1");
    await waitFor(() => expect(saveButton().disabled).toBe(false));
  });

  it("sends a trimmed note and blocks one over 500 characters", async () => {
    post.mockResolvedValue({
      data: { item: {}, overview: { members, my_net_centavos: 0 } },
      response: new Response(null, { status: 201 }),
    });
    renderDialog();
    fill("Description", "Taxi");
    fill("Amount", "100");

    fill("Note (optional)", "x".repeat(501));
    expect(await screen.findByText("Use 500 characters or fewer")).toBeTruthy();
    expect(saveButton().disabled).toBe(true);

    fill("Note (optional)", "  Jonas Grill  ");
    await waitFor(() => expect(saveButton().disabled).toBe(false));
    fireEvent.click(saveButton());

    await waitFor(() => expect(post).toHaveBeenCalledTimes(1));
    expect(post.mock.calls[0][1].body.note).toBe("Jonas Grill");
  });
});
