import { describe, expect, it } from "vitest";
import { MAX_BACKOFF_MS, POLL_MS, pollDelay } from "./polling";

describe("pollDelay", () => {
  it("is 30 s with no failures and stays within +/-10%", () => {
    expect(pollDelay(0, () => 0.5)).toBe(POLL_MS);
    expect(pollDelay(0, () => 0)).toBe(POLL_MS * 0.9);
    expect(pollDelay(0, () => 1)).toBe(POLL_MS * 1.1);
  });

  it("doubles per failure and caps at 5 minutes", () => {
    expect(pollDelay(1, () => 0.5)).toBe(60_000);
    expect(pollDelay(2, () => 0.5)).toBe(120_000);
    expect(pollDelay(9, () => 0.5)).toBe(MAX_BACKOFF_MS);
  });
});
