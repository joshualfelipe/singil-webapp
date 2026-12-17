import { describe, expect, it } from "vitest";
import { describeNotification, type Notification } from "./notifications";

function make(type: string, data: Record<string, unknown> = {}): Notification {
  const base = {
    id: 1,
    group_id: "g",
    actor_id: "a",
    created_at: "2026-12-16T01:00:00Z",
    read_at: null,
  };
  return {
    ...base,
    type,
    data: { actor_name: "Ben", group_name: "Trip", ...data },
  };
}

describe("describeNotification", () => {
  it("names the expense and the group", () => {
    expect(
      describeNotification(make("expense_added", { title: "Dinner" })),
    ).toBe("Ben added “Dinner” in Trip");
  });

  it("shows payment amounts in pesos", () => {
    expect(
      describeNotification(
        make("payment_recorded", { amount_centavos: 50000 }),
      ),
    ).toContain("₱500.00");
    expect(
      describeNotification(make("payment_undone", { amount_centavos: 50000 })),
    ).toContain("undid");
  });

  it("covers joining, being added and becoming owner", () => {
    expect(describeNotification(make("member_joined"))).toBe("Ben joined Trip");
    expect(describeNotification(make("member_added"))).toBe(
      "Ben added you to Trip",
    );
    expect(describeNotification(make("ownership_transferred"))).toBe(
      "Ben made you the owner of Trip",
    );
  });

  it("falls back for a type it does not know", () => {
    expect(describeNotification(make("something_new"))).toBe(
      "Ben made a change in Trip",
    );
  });
});
