import { describe, expect, it, vi } from "vitest";
import { ApiError, loadErrorMessage, saveErrorMessage, unwrap } from "./errors";

describe("unwrap", () => {
  it("returns the data of a successful result", () => {
    const result = { data: { ok: true }, response: new Response(null, { status: 200 }) };

    expect(unwrap(result)).toEqual({ ok: true });
  });

  it("throws an ApiError with the code and message from the spec error shape", () => {
    const result = {
      error: { error: { code: "NOT_A_MEMBER", message: "You are not a member of this group" } },
      response: new Response(null, { status: 403 }),
    };

    expect(() => unwrap(result)).toThrow(ApiError);
    expect(() => unwrap(result)).toThrow("You are not a member of this group");
  });

  it("falls back to a generic message for an unknown error body", () => {
    const result = { error: undefined, response: new Response(null, { status: 500 }) };

    expect(() => unwrap(result)).toThrow("Something went wrong. Try again");
  });
});

describe("loadErrorMessage", () => {
  it("maps statuses to the spec wording and falls back to the generic message", () => {
    expect(loadErrorMessage(new ApiError(403, "NOT_A_MEMBER", "x"))).toBe("You’re not a member of this group");
    expect(loadErrorMessage(new ApiError(404, "NOT_FOUND", "x"))).toBe("This item no longer exists");
    expect(loadErrorMessage(new ApiError(500, "INTERNAL", "x"))).toBe("Something went wrong. Try again");
    expect(loadErrorMessage(new Error("network"))).toBe("Something went wrong. Try again");
  });
});

describe("saveErrorMessage", () => {
  it("uses the spec wording when the person to remove is already gone", () => {
    expect(saveErrorMessage(new ApiError(404, "MEMBER_NOT_FOUND", "not a member"))).toBe("This item no longer exists");
  });

  it("uses the spec text for conflicts and the server message otherwise", () => {
    expect(saveErrorMessage(new ApiError(409, "CONFLICT", "stale"))).toBe("Someone just changed this. Reload to see the latest");
    expect(saveErrorMessage(new ApiError(403, "NOT_INVOLVED", "You are not part of this expense"))).toBe(
      "You are not part of this expense",
    );
    expect(saveErrorMessage(new Error("network"))).toBe("Something went wrong. Try again");
  });
});

describe("withAuthToken", () => {
  it("sends the Supabase access token as a Bearer header", async () => {
    vi.stubEnv("VITE_API_URL", "http://localhost:8000/api/v1");
    vi.doMock("@/lib/supabase", () => ({
      supabase: {
        auth: { getSession: async () => ({ data: { session: { access_token: "abc" } } }) },
      },
    }));
    const { withAuthToken } = await import("./client");
    const request = new Request("http://localhost:8000/api/v1/me");

    await withAuthToken.onRequest?.({ request } as never);

    expect(request.headers.get("Authorization")).toBe("Bearer abc");
  });

  it("uses the generic text for rate limits, server errors and network failures", () => {
    expect(saveErrorMessage(new ApiError(429, "RATE_LIMITED", "slow down"))).toBe("Too many requests. Try again in a moment");
    expect(saveErrorMessage(new ApiError(500, "DATABASE_ERROR", "A database error occurred."))).toBe("Something went wrong. Try again");
    expect(saveErrorMessage(new TypeError("Failed to fetch"))).toBe("Something went wrong. Try again");
  });
});
