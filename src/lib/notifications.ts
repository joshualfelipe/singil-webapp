import type { components } from "@/api/schema";
import { DEFAULT_CURRENCY, moneyIn } from "@/lib/money";

export type Notification = components["schemas"]["NotificationResponse"];

function text(value: unknown): string {
  return String(value ?? "");
}

// One notification in words: "Ben added “Dinner” in Trip"
export function describeNotification(notification: Notification): string {
  const { type, data } = notification;
  const actor = text(data.actor_name);
  const group = text(data.group_name);
  const amount = moneyIn(text(data.currency) || DEFAULT_CURRENCY)(Number(data.amount_centavos ?? 0));

  switch (type) {
    case "expense_added":
      return `${actor} added “${text(data.title)}” in ${group}`;
    case "payment_recorded":
      return `${actor} recorded a payment of ${amount} in ${group}`;
    case "payment_undone":
      return `${actor} undid a payment of ${amount} in ${group}`;
    case "member_joined":
      return `${actor} joined ${group}`;
    case "member_added":
      return `${actor} added you to ${group}`;
    case "ownership_transferred":
      return `${actor} made you the owner of ${group}`;
    default:
      return `${actor} made a change in ${group}`;
  }
}
