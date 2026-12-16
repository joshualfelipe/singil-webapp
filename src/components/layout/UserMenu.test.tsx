import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { saveTheme } from "@/lib/theme";
import { UserMenu } from "./UserMenu";

const signOut = vi.fn();
vi.mock("@/lib/supabase", () => ({ supabase: { auth: { signOut: () => signOut() } } }));
vi.mock("@/hooks/useMe", () => ({ useMe: () => ({ data: { name: "Ana", email: "ana@example.com", avatar_url: null } }) }));

afterEach(() => {
  cleanup();
  saveTheme("system");
  signOut.mockReset();
});

function openMenu() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <UserMenu />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  fireEvent.keyDown(screen.getByRole("button", { name: "Account menu" }), { key: "Enter" });
}

describe("UserMenu", () => {
  it("shows who is signed in and links to the profile", async () => {
    openMenu();

    expect(await screen.findByText("ana@example.com")).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: "Profile" }).getAttribute("href")).toBe("/profile");
  });

  it("signs out", async () => {
    openMenu();
    fireEvent.click(await screen.findByRole("menuitem", { name: "Sign out" }));

    expect(signOut).toHaveBeenCalled();
  });

  it("switches to dark and remembers the choice", async () => {
    openMenu();
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Dark" }));

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("singil-theme")).toBe("dark");
  });

  it("goes back to following the system", async () => {
    saveTheme("dark");
    openMenu();
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "System" }));

    expect(localStorage.getItem("singil-theme")).toBeNull();
  });
});
