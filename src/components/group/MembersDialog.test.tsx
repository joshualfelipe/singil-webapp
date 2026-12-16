import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MembersDialog } from "./MembersDialog";

const post = vi.fn();
const del = vi.fn();
vi.mock("@/api/client", () => ({ api: { POST: (...args: unknown[]) => post(...args), DELETE: (...args: unknown[]) => del(...args) } }));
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
  del.mockReset();
  vi.restoreAllMocks();
});

function LocationProbe() {
  const { pathname, search } = useLocation();
  return (
    <>
      <output data-testid="search">{search}</output>
      <output data-testid="path">{pathname}</output>
    </>
  );
}

function renderDialog(url = "/groups/g1?modal=members", meId = "me") {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <MembersDialog groupId="g1" groupName="Boracay Trip" createdBy="me" members={members} balances={balances} meId={meId} />
        <LocationProbe />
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

    expect((await screen.findByRole("alert")).textContent).toContain("not a member of this group");
  });

  describe("removing a member", () => {
    const removeButton = (name: string) => screen.queryByRole("button", { name: `Remove ${name}` });
    const removed = {
      data: { item: { message: "Ana Cruz was removed from the group." }, overview: { members: members.slice(0, 1), my_net_centavos: 0 } },
      response: new Response(null, { status: 200 }),
    };

    it("shows Remove for everyone else, but not for yourself, to the group creator", () => {
      renderDialog();

      expect(removeButton("Ana Cruz")).toBeTruthy();
      expect(removeButton("Rui Diaz")).toBeTruthy();
      expect(removeButton("Maya Kho")).toBeNull();
    });

    it("hides Remove from members who did not create the group", () => {
      renderDialog("/groups/g1?modal=members", "ana");

      expect(removeButton("Rui Diaz")).toBeNull();
      expect(removeButton("Maya Kho")).toBeNull();
    });

    it("asks for confirmation and does nothing on Cancel", () => {
      renderDialog();
      fireEvent.click(removeButton("Ana Cruz") as HTMLElement);

      expect(screen.getByText("Remove Ana Cruz from Boracay Trip?")).toBeTruthy();
      expect(screen.getByText("They will lose access. You can add them back later.")).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

      expect(screen.queryByText("Remove Ana Cruz from Boracay Trip?")).toBeNull();
      expect(del).not.toHaveBeenCalled();
    });

    it("removes the member on confirm and closes the confirmation", async () => {
      del.mockResolvedValue(removed);
      renderDialog();
      fireEvent.click(removeButton("Ana Cruz") as HTMLElement);
      fireEvent.click(screen.getByRole("button", { name: "Remove" }));

      await waitFor(() =>
        expect(del).toHaveBeenCalledWith("/api/v1/groups/{group_id}/members/{user_id}", {
          params: { path: { group_id: "g1", user_id: "ana" } },
        }),
      );
      await waitFor(() => expect(screen.queryByText("Remove Ana Cruz from Boracay Trip?")).toBeNull());
    });

    it("explains the open balance with the amount and a way to Settle up", async () => {
      del.mockResolvedValue({
        error: { error: { code: "BALANCE_NOT_ZERO", message: "Settle up with this person before removing them from the group" } },
        response: new Response(null, { status: 409 }),
      });
      renderDialog();
      fireEvent.click(removeButton("Rui Diaz") as HTMLElement);
      fireEvent.click(screen.getByRole("button", { name: "Remove" }));

      expect((await screen.findByRole("alert")).textContent).toContain("You owe Rui Diaz ₱3,650.00. Settle up before removing them.");
      fireEvent.click(screen.getByRole("button", { name: "Settle up" }));

      expect(screen.getByTestId("search").textContent).toBe("?modal=settle&with=rui");
    });

    it("uses the spec wording when the person is already gone", async () => {
      del.mockResolvedValue({
        error: { error: { code: "MEMBER_NOT_FOUND", message: "not a member" } },
        response: new Response(null, { status: 404 }),
      });
      renderDialog();
      fireEvent.click(removeButton("Ana Cruz") as HTMLElement);
      fireEvent.click(screen.getByRole("button", { name: "Remove" }));

      expect((await screen.findByRole("alert")).textContent).toBe("This item no longer exists");
    });

    it("disables Remove while offline", () => {
      vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
      renderDialog();

      expect((removeButton("Ana Cruz") as HTMLButtonElement).disabled).toBe(true);
    });
  });

  describe("leaving the group", () => {
    const leaveButton = () => screen.queryByRole("button", { name: "Leave group" });

    it("is offered to members who did not create the group, not to the creator", () => {
      renderDialog("/groups/g1?modal=members", "ana");
      expect(leaveButton()).toBeTruthy();

      cleanup();
      renderDialog();
      expect(leaveButton()).toBeNull();
    });

    it("leaves on confirm and goes back to the groups list", async () => {
      del.mockResolvedValue({ data: { item: { message: "You left the group." } }, response: new Response(null, { status: 200 }) });
      renderDialog("/groups/g1?modal=members", "ana");
      fireEvent.click(leaveButton() as HTMLElement);
      fireEvent.click(screen.getAllByRole("button", { name: "Leave group" }).at(-1) as HTMLElement);

      await waitFor(() => expect(screen.getByTestId("path").textContent).toBe("/groups"));
      expect(del).toHaveBeenCalledWith("/api/v1/groups/{group_id}/members/me", { params: { path: { group_id: "g1" } } });
    });

    it("tells the user to settle up first when the balance is not zero", async () => {
      del.mockResolvedValue({
        error: { error: { code: "BALANCE_NOT_ZERO", message: "x" } },
        response: new Response(null, { status: 409 }),
      });
      renderDialog("/groups/g1?modal=members", "ana");
      fireEvent.click(leaveButton() as HTMLElement);
      fireEvent.click(screen.getAllByRole("button", { name: "Leave group" }).at(-1) as HTMLElement);

      expect((await screen.findByRole("alert")).textContent).toContain("Settle up first");
      expect(screen.getByRole("button", { name: "Settle up" })).toBeTruthy();
    });
  });

  describe("deleting the group", () => {
    const openDelete = () => fireEvent.click(screen.getByRole("button", { name: "Delete group" }));
    const typeName = (text: string) => fireEvent.change(screen.getByLabelText("Type the group name to confirm"), { target: { value: text } });
    const confirmButton = () => screen.getAllByRole("button", { name: "Delete group" }).at(-1) as HTMLButtonElement;

    it("is offered only to the creator, who cannot leave", () => {
      renderDialog();
      expect(screen.getByRole("button", { name: "Delete group" })).toBeTruthy();
      expect(screen.queryByRole("button", { name: "Leave group" })).toBeNull();

      cleanup();
      renderDialog("/groups/g1?modal=members", "ana");
      expect(screen.queryByRole("button", { name: "Delete group" })).toBeNull();
    });

    it("needs the group name typed before it can delete", () => {
      renderDialog();
      openDelete();
      expect(confirmButton().disabled).toBe(true);

      typeName("boracay");
      expect(confirmButton().disabled).toBe(true);
      typeName("Boracay Trip");
      expect(confirmButton().disabled).toBe(false);
    });

    it("deletes and goes back to the groups list", async () => {
      del.mockResolvedValue({ data: { item: { message: "Group deleted." } }, response: new Response(null, { status: 200 }) });
      renderDialog();
      openDelete();
      typeName("Boracay Trip");
      fireEvent.click(confirmButton());

      await waitFor(() => expect(screen.getByTestId("path").textContent).toBe("/groups"));
      expect(del).toHaveBeenCalledWith("/api/v1/groups/{group_id}", { params: { path: { group_id: "g1" } } });
    });

    it("warns to settle up first when balances are open", async () => {
      del.mockResolvedValue({
        error: { error: { code: "BALANCE_NOT_ZERO", message: "x" } },
        response: new Response(null, { status: 409 }),
      });
      renderDialog();
      openDelete();
      typeName("Boracay Trip");
      fireEvent.click(confirmButton());

      expect((await screen.findByRole("alert")).textContent).toContain("Everyone must be settled up");
      expect(screen.getByRole("button", { name: "Settle up" })).toBeTruthy();
    });
  });
});
