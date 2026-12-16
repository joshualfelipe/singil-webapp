import { describe, expect, it, vi } from "vitest";
import { ApiError, unwrap } from "./errors";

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
});
