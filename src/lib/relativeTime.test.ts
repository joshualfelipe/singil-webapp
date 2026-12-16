import { describe, expect, it } from "vitest";
import { relativeTime } from "./relativeTime";

describe("relativeTime", () => {
  it("words the elapsed time", () => {
    expect(relativeTime(0, 30_000)).toBe("just now");
    expect(relativeTime(0, 2 * 60_000 + 5_000)).toBe("2 min ago");
    expect(relativeTime(0, 3 * 3_600_000)).toBe("3 h ago");
  });
});
