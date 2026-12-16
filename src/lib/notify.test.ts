import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@/api/errors";

const error = vi.fn();
vi.mock("sonner", () => ({ toast: { error: (...args: unknown[]) => error(...args) } }));

import { toastError } from "./notify";

describe("toastError", () => {
  it("stays until dismissed and offers Retry when there is something to retry", () => {
    const retry = vi.fn();
    toastError(new ApiError(500, "DATABASE_ERROR", "boom"), retry);

    const [message, options] = error.mock.calls[0];
    expect(message).toBe("Something went wrong. Try again");
    expect(options.duration).toBe(Infinity);
    expect(options.action.label).toBe("Retry");
    options.action.onClick();
    expect(retry).toHaveBeenCalled();
  });

  it("offers Reload when there is nothing to retry", () => {
    error.mockClear();
    toastError(new ApiError(409, "CONFLICT", "stale"));

    expect(error.mock.calls[0][1].action.label).toBe("Reload");
  });
});
