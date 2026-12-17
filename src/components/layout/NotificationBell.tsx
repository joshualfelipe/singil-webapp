import { Bell } from "lucide-react";
import { Popover } from "radix-ui";
import { useState } from "react";
import { Link } from "react-router";
import { LoadMoreButton } from "@/components/group/LoadMoreButton";
import {
  useMarkAllRead,
  useNotifications,
  useUnreadCount,
} from "@/hooks/useNotifications";
import { timeAgo } from "@/lib/dates";
import { describeNotification } from "@/lib/notifications";

// The bell in the top bar: a badge with the unread count, and a list of what happened
export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { data: unread } = useUnreadCount();
  const list = useNotifications(open);
  const markAllRead = useMarkAllRead();
  const count = unread?.unread_count ?? 0;
  const items = list.data?.pages.flatMap((page) => page.items) ?? [];

  // The dots stay while the list is open and everything is marked read when it closes
  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next && count > 0) markAllRead.mutate();
  }

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger
        aria-label={
          count > 0 ? `Notifications, ${count} unread` : "Notifications"
        }
        className="relative flex size-11 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Bell className="block size-7" />
        {count > 0 && (
          <span className="absolute top-0 right-0 flex min-w-4.5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-white">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={6}
          className="z-50 max-h-[70vh] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-card border border-line bg-card p-2 shadow-lg"
        >
          <p className="px-3 py-2 text-sm font-semibold">Notifications</p>
          {list.isPending && (
            <p className="px-3 py-4 text-sm text-muted-foreground">Loading…</p>
          )}
          {list.isError && (
            <p className="px-3 py-4 text-sm text-muted-foreground">
              Couldn’t load notifications.
            </p>
          )}
          {list.isSuccess && items.length === 0 && (
            <p className="px-3 py-4 text-sm text-muted-foreground">
              Nothing yet.
            </p>
          )}
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/groups/${item.group_id}`}
                  onClick={() => onOpenChange(false)}
                  className="flex min-h-11 items-start gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted"
                >
                  <span
                    aria-hidden
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${item.read_at ? "bg-transparent" : "bg-accent"}`}
                  />
                  <span className="min-w-0">
                    <span className="block">{describeNotification(item)}</span>
                    <span className="block text-xs text-muted-foreground">
                      {timeAgo(item.created_at)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {list.hasNextPage && (
            <LoadMoreButton
              loading={list.isFetchingNextPage}
              onClick={() => list.fetchNextPage()}
            />
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
