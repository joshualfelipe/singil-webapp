import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ResponsiveDialog } from "./ResponsiveDialog";

afterEach(cleanup);

function stubScreen(isMobile: boolean) {
  window.matchMedia = vi.fn().mockReturnValue({
    matches: isMobile,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
}

function renderDialog(onClose = vi.fn()) {
  render(
    <ResponsiveDialog open onClose={onClose} title="Add expense" footer={<button>Save</button>}>
      <p>Form body</p>
    </ResponsiveDialog>,
  );
  return onClose;
}

describe("ResponsiveDialog", () => {
  it("is a centered dialog with a close button on desktop", () => {
    stubScreen(false);
    renderDialog();

    expect(screen.getByRole("dialog", { name: "Add expense" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
    expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();
  });

  it("is a full-screen view with a back arrow on mobile", () => {
    stubScreen(true);
    const onClose = renderDialog();

    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    expect(screen.getByText("Form body")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onClose).toHaveBeenCalled();
  });
});
