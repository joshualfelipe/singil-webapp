import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useIdempotencyKey } from "@/hooks/useIdempotencyKey";

describe("useIdempotencyKey", () => {
  it("reuses the key for the same request and changes it for another or after a success", () => {
    const { result } = renderHook(() => useIdempotencyKey());

    const first = result.current.headersFor({ name: "Trip" });
    expect(result.current.headersFor({ name: "Trip" })).toEqual(first);
    expect(result.current.headersFor({ name: "Dinner" })).not.toEqual(first);

    const second = result.current.headersFor({ name: "Dinner" });
    result.current.renew();
    expect(result.current.headersFor({ name: "Dinner" })).not.toEqual(second);
  });
});
