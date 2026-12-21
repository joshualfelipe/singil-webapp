import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NewGroupDialog } from "./NewGroupDialog";

const post = vi.fn();
vi.mock("@/api/client", () => ({ api: { POST: (...args: unknown[]) => post(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
});
afterEach(cleanup);

function renderDialog(url = "/groups?modal=new-group") {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <NewGroupDialog />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function typeName(value: string) {
  fireEvent.change(screen.getByLabelText("Group name"), { target: { value } });
}

describe("NewGroupDialog", () => {
  it("renders nothing unless ?modal=new-group is in the URL", () => {
    renderDialog("/groups");

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keeps Create disabled until a name is typed, then posts the trimmed name", async () => {
    post.mockResolvedValue({
      data: { item: { id: "g1", name: "Boracay trip" }, overview: { members: [{}], my_net_centavos: 0 } },
      response: new Response(null, { status: 201 }),
    });
    renderDialog();
    const create = screen.getByRole("button", { name: "Create group" }) as HTMLButtonElement;
    expect(create.disabled).toBe(true);

    typeName("  Boracay trip  ");
    expect(create.disabled).toBe(false);
    fireEvent.click(create);

    await waitFor(() => expect(post).toHaveBeenCalledWith("/api/v1/groups", { params: { header: { "idempotency-key": expect.any(String) } }, body: { name: "Boracay trip", currency: "PHP" } }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("shows the API error under the field and stays open", async () => {
    post.mockResolvedValue({
      error: { error: { code: "VALIDATION_ERROR", message: "Name is too long" } },
      response: new Response(null, { status: 422 }),
    });
    renderDialog();

    typeName("x");
    fireEvent.click(screen.getByRole("button", { name: "Create group" }));

    expect((await screen.findByRole("alert")).textContent).toBe("Name is too long");
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});
