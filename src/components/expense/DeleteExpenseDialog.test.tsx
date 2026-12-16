import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DeleteExpenseDialog } from "./DeleteExpenseDialog";

const del = vi.fn();
const post = vi.fn();
vi.mock("@/api/client", () => ({
  api: { DELETE: (...args: unknown[]) => del(...args), POST: (...args: unknown[]) => post(...args) },
}));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast: toastMock }));

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const changed = { item: { id: "e1", group_id: "g1" }, overview: { members: [], my_net_centavos: 0 } };
const ok = (data: unknown) => ({ data, response: new Response(null, { status: 200 }) });

function renderDialog(url = "/groups/g1?modal=delete&expense=e1") {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <DeleteExpenseDialog />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("DeleteExpenseDialog", () => {
  it("renders nothing unless the URL asks to delete an expense", () => {
    renderDialog("/groups/g1");

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("deletes after confirming and offers Undo in a toast, even on mobile", async () => {
    del.mockResolvedValue(ok(changed));
    renderDialog();
    expect(screen.getByRole("dialog")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    await waitFor(() =>
      expect(del).toHaveBeenCalledWith("/api/v1/expenses/{expense_id}", { params: { path: { expense_id: "e1" } } }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    const [message, options] = toastMock.mock.calls[0];
    expect(message).toBe("Expense deleted");
    expect(options.duration).toBe(6000);
    expect(options.action.label).toBe("Undo");
  });

  it("Undo restores the expense", async () => {
    del.mockResolvedValue(ok(changed));
    post.mockResolvedValue(ok(changed));
    renderDialog();

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(toastMock).toHaveBeenCalled());
    toastMock.mock.calls[0][1].action.onClick();

    await waitFor(() =>
      expect(post).toHaveBeenCalledWith("/api/v1/expenses/{expense_id}/restore", {
        params: { path: { expense_id: "e1" } },
      }),
    );
    await waitFor(() => expect(toastMock.success).toHaveBeenCalledWith("Expense restored"));
  });

  it("Cancel closes without deleting", async () => {
    renderDialog();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(del).not.toHaveBeenCalled();
  });

  it("keeps the dialog open and shows the error when the delete fails", async () => {
    del.mockResolvedValue({
      error: { error: { code: "NOT_INVOLVED", message: "You are not part of this expense" } },
      response: new Response(null, { status: 403 }),
    });
    renderDialog();

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    expect((await screen.findByRole("alert")).textContent).toBe("You are not part of this expense");
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});
