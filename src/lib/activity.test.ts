import { describe, expect, it } from "vitest";
import { moneyIn } from "./money";
import { changedFields, describeActivity } from "./activity";

const peso = moneyIn("PHP");

const ME = "me";
const members = [
  { user_id: ME, name: "Maya Kho", avatar_url: null },
  { user_id: "ana", name: "Ana Cruz", avatar_url: null },
];

function entry(action: string, overrides: object = {}) {
  return {
    id: 1,
    action,
    actor: "ana",
    entity_id: null,
    before: null,
    after: null,
    created_at: "2026-12-16T08:00:00Z",
    by_admin: false,
    ...overrides,
  };
}

describe("describeActivity", () => {
  it("words a created expense with its amount", () => {
    const result = describeActivity(entry("expense.created", { after: { description: "Dinner", amount_centavos: 64000 } }), members, ME, peso);

    expect(result.text).toBe("Ana Cruz added “Dinner” (₱640.00)");
  });

  it("says You when I did it", () => {
    const result = describeActivity(entry("expense.deleted", { actor: ME, before: { description: "Dinner" } }), members, ME, peso);

    expect(result.text).toBe("You deleted “Dinner”");
  });

  it("shows before → after for every field an edit changed", () => {
    const before = { description: "Dinner", amount_centavos: 64000, paid_by: "ana", expense_date: "2026-12-12", note: null };
    const after = { ...before, amount_centavos: 70000, paid_by: ME, note: "Jonas Grill" };
    const result = describeActivity(entry("expense.updated", { before, after }), members, ME, peso);

    expect(result.text).toBe("Ana Cruz edited “Dinner”");
    expect(result.lines).toEqual([
      "Amount: ₱640.00 → ₱700.00",
      "Paid by: Ana Cruz → You",
      "Note: none → “Jonas Grill”",
    ]);
  });

  it("words payments, undone payments, members and renames", () => {
    const payment = { from_user: "ana", to_user: ME, amount_centavos: 50000 };

    expect(describeActivity(entry("settlement.created", { after: payment }), members, ME, peso).text).toBe(
      "Ana Cruz recorded a payment: Ana Cruz paid you ₱500.00",
    );
    expect(describeActivity(entry("settlement.deleted", { before: payment }), members, ME, peso).text).toBe(
      "Ana Cruz undid a payment: Ana Cruz paid you ₱500.00",
    );
    expect(describeActivity(entry("member.removed", { before: { user_id: "rui", name: "Rui Diaz" } }), members, ME, peso).text).toBe(
      "Ana Cruz removed Rui Diaz from the group",
    );
    expect(describeActivity(entry("member.added", { after: { name: "Rui Diaz" } }), members, ME, peso).text).toBe("Ana Cruz added Rui Diaz to the group");
    expect(describeActivity(entry("group.renamed", { before: { name: "Trip" }, after: { name: "Boracay" } }), members, ME, peso).text).toBe(
      "Ana Cruz renamed the group “Trip” → “Boracay”",
    );
  });

  it("falls back to a generic line for an unknown action", () => {
    expect(describeActivity(entry("something.new"), members, ME, peso).text).toBe("Ana Cruz made a change");
  });
});

describe("changedFields", () => {
  it("is empty when nothing changed", () => {
    expect(changedFields({ description: "A" }, { description: "A" }, members, ME, peso)).toEqual([]);
  });
});
