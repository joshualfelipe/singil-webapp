import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NotificationBell } from "./NotificationBell";

const markAllRead = vi.fn();
let unread = 2;

vi.mock("@/hooks/useNotifications", () => ({
  useUnreadCount: () => ({ data: { unread_count: unread } }),
  useMarkAllRead: () => ({ mutate: markAllRead }),
  useNotifications: () => ({
    isPending: false,
    isError: false,
    isSuccess: true,
    hasNextPage: false,
    isFetchingNextPage: false,
    data: {
      pages: [
        {
          items: [
            {
              id: 1,
              type: "member_joined",
              group_id: "g1",
              actor_id: "a",
              data: { actor_name: "Ben", group_name: "Trip" },
              created_at: new Date().toISOString(),
              read_at: null,
            },
          ],
        },
      ],
    },
  }),
}));

afterEach(() => {
  cleanup();
  markAllRead.mockReset();
  unread = 2;
});

function renderBell() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <NotificationBell />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("NotificationBell", () => {
  it("shows the unread count on the bell", () => {
    renderBell();

    expect(
      screen.getByRole("button", { name: "Notifications, 2 unread" }),
    ).toBeTruthy();
  });

  it("lists what happened and links to the group", () => {
    renderBell();
    fireEvent.click(screen.getByRole("button", { name: /Notifications/ }));

    expect(
      screen.getByText("Ben joined Trip").closest("a")?.getAttribute("href"),
    ).toBe("/groups/g1");
  });

  it("marks everything read when it closes", () => {
    renderBell();
    fireEvent.click(screen.getByRole("button", { name: /Notifications/ }));
    fireEvent.keyDown(screen.getByText("Ben joined Trip"), { key: "Escape" });

    expect(markAllRead).toHaveBeenCalledOnce();
  });

  it("does not call the server when nothing is unread", () => {
    unread = 0;
    renderBell();
    fireEvent.click(screen.getByRole("button", { name: "Notifications" }));
    fireEvent.keyDown(screen.getByText("Ben joined Trip"), { key: "Escape" });

    expect(markAllRead).not.toHaveBeenCalled();
  });
});
