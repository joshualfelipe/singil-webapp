import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import ProfilePage from "./ProfilePage";

const get = vi.fn();
const patch = vi.fn();
vi.mock("@/api/client", () => ({ api: { GET: (...args: unknown[]) => get(...args), PATCH: (...args: unknown[]) => patch(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

const me = { id: "me", name: "Maya Kho", email: "maya@example.com", avatar_url: null, groups: [] };

afterEach(() => {
  cleanup();
  get.mockReset();
  patch.mockReset();
});

function renderPage() {
  get.mockResolvedValue({ data: me, response: new Response(null, { status: 200 }) });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const nameField = async () => (await screen.findByLabelText("Display name")) as HTMLInputElement;
const saveButton = () => screen.getByRole("button", { name: "Save changes" }) as HTMLButtonElement;

describe("ProfilePage", () => {
  it("shows the name and a read-only email, with Save off until the name changes", async () => {
    renderPage();

    expect((await nameField()).value).toBe("Maya Kho");
    expect((screen.getByLabelText("Email") as HTMLInputElement).value).toBe("maya@example.com");
    expect(saveButton().disabled).toBe(true);

    fireEvent.change(await nameField(), { target: { value: "   " } });
    expect(saveButton().disabled).toBe(true);
    fireEvent.change(await nameField(), { target: { value: "Maya K." } });
    expect(saveButton().disabled).toBe(false);
  });

  it("saves the trimmed name", async () => {
    patch.mockResolvedValue({ data: { item: { ...me, name: "Maya K." } }, response: new Response(null, { status: 200 }) });
    renderPage();
    fireEvent.change(await nameField(), { target: { value: " Maya K. " } });
    fireEvent.click(saveButton());

    await waitFor(() => expect(patch).toHaveBeenCalledWith("/api/v1/me", { body: { name: "Maya K." } }));
    await waitFor(() => expect(saveButton().disabled).toBe(true));
  });

  it("shows the server error", async () => {
    patch.mockResolvedValue({
      error: { error: { code: "VALIDATION_ERROR", message: "x" } },
      response: new Response(null, { status: 422 }),
    });
    renderPage();
    fireEvent.change(await nameField(), { target: { value: "Maya K." } });
    fireEvent.click(saveButton());

    expect(await screen.findByRole("alert")).toBeTruthy();
  });
});
