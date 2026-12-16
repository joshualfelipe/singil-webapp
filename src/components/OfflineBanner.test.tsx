import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OfflineBanner } from "./OfflineBanner";

function setOnline(value: boolean) {
  Object.defineProperty(navigator, "onLine", { configurable: true, value });
  act(() => {
    window.dispatchEvent(new Event(value ? "online" : "offline"));
  });
}

afterEach(() => {
  cleanup();
  setOnline(true);
});

describe("OfflineBanner", () => {
  it("shows only while the browser is offline", () => {
    render(<OfflineBanner />);
    expect(screen.queryByRole("status")).toBeNull();

    setOnline(false);
    expect(screen.getByRole("status").textContent).toContain("You’re offline");

    setOnline(true);
    expect(screen.queryByRole("status")).toBeNull();
  });
});
