import { readFileSync } from "node:fs";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SessionContext } from "@/lib/session-context";
import LoginPage from "./LoginPage";

vi.mock("@/lib/supabase", () => ({ supabase: { auth: { signInWithOAuth: vi.fn() } } }));

afterEach(cleanup);

function renderLogin() {
  return render(
    <SessionContext.Provider value={{ session: null, loading: false }}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </SessionContext.Provider>,
  );
}

describe("LoginPage", () => {
  it("shows the mockup copy", () => {
    renderLogin();

    expect(screen.getByRole("heading", { name: "Singil" })).toBeTruthy();
    expect(screen.getByText("Split bills, skip the math.")).toBeTruthy();
    expect(screen.getByText("Track shared expenses and see who owes whom.")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Continue with Google/ })).toBeTruthy();
    expect(screen.getByText(/Your account is created the first time you sign in/)).toBeTruthy();
  });

  it("uses the accent token for the heading and an outlined button", () => {
    renderLogin();

    expect(screen.getByRole("heading", { name: "Singil" }).className).toContain("text-accent");
    const button = screen.getByRole("button", { name: /Continue with Google/ });
    expect(button.getAttribute("data-variant")).toBe("outline");
  });
});

describe("design tokens", () => {
  const css = readFileSync("src/index.css", "utf-8");
  const rootBlock = css.slice(css.indexOf(":root {"), css.indexOf(".dark {"));

  it.each([
    ["--background", "#f6f7f4"],
    ["--foreground", "#1b1f1d"],
    ["--primary", "#0f6b5c"],
    ["--accent", "#0f6b5c"],
    ["--card", "#ffffff"],
    ["--border", "#e1e5df"],
  ])("maps %s to the spec value", (name, value) => {
    expect(rootBlock).toContain(`${name}: ${value};`);
  });
});
