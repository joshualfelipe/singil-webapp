import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RenameGroupDialog } from "./RenameGroupDialog";

const patch = vi.fn();
vi.mock("@/api/client", () => ({ api: { PATCH: (...args: unknown[]) => patch(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
});
afterEach(() => {
  cleanup();
  patch.mockReset();
});

function renderDialog(url = "/groups/g1?modal=rename", meId = "me") {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <RenameGroupDialog groupId="g1" currentName="Boracay Trip" currentCurrency="PHP" createdBy="me" meId={meId} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const saveButton = () => screen.getByRole("button", { name: "Save changes" }) as HTMLButtonElement;

describe("RenameGroupDialog", () => {
  it("renders nothing unless ?modal=rename is in the URL", () => {
    renderDialog("/groups/g1");

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("starts with the current name and only saves a real change", async () => {
    patch.mockResolvedValue({
      data: { item: {}, overview: { members: [{}], my_net_centavos: 0 } },
      response: new Response(null, { status: 200 }),
    });
    renderDialog();
    const field = screen.getByLabelText("Group name") as HTMLInputElement;
    expect(field.value).toBe("Boracay Trip");
    expect(saveButton().disabled).toBe(true);

    fireEvent.change(field, { target: { value: "  Siargao Trip " } });
    expect(saveButton().disabled).toBe(false);
    fireEvent.click(saveButton());

    await waitFor(() =>
      expect(patch).toHaveBeenCalledWith("/api/v1/groups/{group_id}", {
        params: { path: { group_id: "g1" } },
        body: { name: "Siargao Trip", currency: "PHP" },
      }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("shows the API error and stays open", async () => {
    patch.mockResolvedValue({
      error: { error: { code: "NOT_A_MEMBER", message: "You're not a member of this group" } },
      response: new Response(null, { status: 403 }),
    });
    renderDialog();

    fireEvent.change(screen.getByLabelText("Group name"), { target: { value: "New name" } });
    fireEvent.click(saveButton());

    expect((await screen.findByRole("alert")).textContent).toBe("You’re not a member of this group");
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("cannot save while offline", () => {
    Object.defineProperty(navigator, "onLine", { configurable: true, value: false });
    renderDialog();
    fireEvent.change(screen.getByLabelText("Group name"), { target: { value: "Siargao Trip" } });

    expect(saveButton().disabled).toBe(true);

    Object.defineProperty(navigator, "onLine", { configurable: true, value: true });
  });

  it("offers Delete group only to the creator", () => {
    renderDialog();
    expect(screen.getByRole("button", { name: "Delete group" })).toBeTruthy();

    cleanup();
    renderDialog("/groups/g1?modal=rename", "ana");
    expect(screen.queryByRole("button", { name: "Delete group" })).toBeNull();
  });
});
