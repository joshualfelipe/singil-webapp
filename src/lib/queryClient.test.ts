import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/api/errors";

const signOut = vi.fn();
vi.mock("@/lib/supabase", () => ({ supabase: { auth: { signOut: () => signOut() } } }));

import { handleUnauthorized, SESSION_EXPIRED_KEY } from "./queryClient";

beforeEach(() => {
  signOut.mockClear();
  sessionStorage.clear();
});

describe("handleUnauthorized", () => {
  it("signs out and remembers the expiry on a 401", () => {
    handleUnauthorized(new ApiError(401, "UNAUTHORIZED", "Invalid token."));

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem(SESSION_EXPIRED_KEY)).toBe("1");
  });

  it("ignores other errors", () => {
    handleUnauthorized(new ApiError(403, "NOT_A_MEMBER", "nope"));
    handleUnauthorized(new Error("network"));

    expect(signOut).not.toHaveBeenCalled();
  });
});
