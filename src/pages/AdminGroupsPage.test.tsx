import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AdminGroupsPage from "./AdminGroupsPage";

const ID = "0b6f3c1e-1a2b-4c3d-8e4f-123456789abc";
const items = [
  { id: "g1", name: "Boracay trip", currency: "PHP", member_count: 3, owner_name: "Ana", total_spent_centavos: 150000 },
  { id: "g2", name: "Flat", currency: "PHP", member_count: 1, owner_name: "Ben", total_spent_centavos: 2550 },
];
vi.mock("@/hooks/useAdmin", () => ({
  useAdminGroups: () => ({ data: { items }, isError: false, refetch: vi.fn() }),
}));

afterEach(cleanup);

function renderPage() {
  render(
    <MemoryRouter initialEntries={["/admin"]}>
      <Routes>
        <Route path="/admin" element={<AdminGroupsPage />} />
        <Route path="/admin/groups/:id" element={<p>opened group</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

function submitLink(text: string) {
  fireEvent.change(screen.getByLabelText("Group link"), { target: { value: text } });
  fireEvent.click(screen.getByRole("button", { name: "Open" }));
}

describe("AdminGroupsPage", () => {
  it("opens the group from a pasted link", () => {
    renderPage();
    submitLink(`https://singil.app/groups/${ID}`);

    expect(screen.getByText("opened group")).toBeTruthy();
  });

  it("shows an error for text that is not a group link", () => {
    renderPage();
    submitLink("nonsense");

    expect(screen.getByRole("alert").textContent).toContain("doesn’t look like a group link");
  });

  it("lists every group", () => {
    renderPage();

    expect(screen.getByText("Boracay trip")).toBeTruthy();
    expect(screen.getByText("3 members · owner Ana")).toBeTruthy();
    expect(screen.getByText("1 member · owner Ben")).toBeTruthy();
  });
});
