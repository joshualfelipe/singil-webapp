import { describe, expect, it } from "vitest";
import { formatDate, timeAgo, todayInAppZone } from "./dates";

describe("todayInAppZone", () => {
  it("is already the next day in Manila at 16:30 UTC", () => {
    expect(todayInAppZone(new Date("2026-12-16T16:30:00Z"))).toBe("2026-12-17");
  });

  it("is still the same day in Manila at 15:30 UTC", () => {
    expect(todayInAppZone(new Date("2026-12-16T15:30:00Z"))).toBe("2026-12-16");
  });
});

describe("formatDate", () => {
  it("does not shift a plain date by time zone", () => {
    expect(formatDate("2026-12-16")).toBe("Dec 16, 2026");
  });
});

describe("timeAgo", () => {
  const now = new Date("2026-12-16T10:00:00Z");

  it("says just now under a minute", () => {
    expect(timeAgo("2026-12-16T09:59:40Z", now)).toBe("just now");
  });

  it("uses minutes, hours and days", () => {
    expect(timeAgo("2026-12-16T09:58:00Z", now)).toBe("2 minutes ago");
    expect(timeAgo("2026-12-16T07:00:00Z", now)).toBe("3 hours ago");
    expect(timeAgo("2026-12-14T10:00:00Z", now)).toBe("2 days ago");
  });
});
