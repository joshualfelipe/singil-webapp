import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminRoute } from "./AdminRoute";

const useMe = vi.fn();
vi.mock("@/hooks/useMe", () => ({ useMe: () => useMe() }));

afterEach(cleanup);

function renderRoute() {
  render(
    <MemoryRouter initialEntries={["/admin"]}>
      <Routes>
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<p>admin area</p>} />
        </Route>
        <Route path="/groups" element={<p>my groups</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("AdminRoute", () => {
  it("sends a non-admin to their groups", () => {
    useMe.mockReturnValue({ data: { is_admin: false }, isPending: false });
    renderRoute();

    expect(screen.getByText("my groups")).toBeTruthy();
    expect(screen.queryByText("admin area")).toBeNull();
  });

  it("shows the admin pages to an admin", () => {
    useMe.mockReturnValue({ data: { is_admin: true }, isPending: false });
    renderRoute();

    expect(screen.getByText("admin area")).toBeTruthy();
  });
});
