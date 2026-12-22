import { describe, expect, it } from "vitest";
import { groupIdFromLink } from "./groupLink";

const ID = "0b6f3c1e-1a2b-4c3d-8e4f-123456789abc";

describe("groupIdFromLink", () => {
  it("reads the id from a full group URL", () => {
    expect(groupIdFromLink(`https://singil.app/groups/${ID}`)).toBe(ID);
  });

  it("accepts a bare id", () => {
    expect(groupIdFromLink(`  ${ID}  `)).toBe(ID);
  });

  it("lowercases the id", () => {
    expect(groupIdFromLink(ID.toUpperCase())).toBe(ID);
    expect(groupIdFromLink(`https://x.test/groups/${ID.toUpperCase()}`)).toBe(ID);
  });

  it("returns null for garbage and invite links", () => {
    expect(groupIdFromLink("hello")).toBeNull();
    expect(groupIdFromLink("")).toBeNull();
    expect(groupIdFromLink("https://singil.app/join/xyz")).toBeNull();
  });
});
