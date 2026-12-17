import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IDLE_STOP_MS, POLL_MS } from "@/lib/polling";
import { useGroupOverview } from "./useGroupOverview";

const get = vi.fn();
vi.mock("@/api/client", () => ({ api: { GET: (...args: unknown[]) => get(...args) } }));
vi.mock("@/lib/supabase", () => ({ supabase: {} }));

const OK = { data: { group: { id: "g1" } }, response: new Response(null, { status: 200 }) };

function setVisibility(state: "visible" | "hidden") {
  Object.defineProperty(document, "visibilityState", { configurable: true, value: state });
  document.dispatchEvent(new Event("visibilitychange"));
}

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  get.mockReset().mockResolvedValue(OK);
  setVisibility("visible");
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("useGroupOverview polling", () => {
  it("re-checks every 10 s while the tab is visible", async () => {
    renderHook(() => useGroupOverview("g1"), { wrapper });
    await advance(0);
    expect(get).toHaveBeenCalledTimes(1);

    await advance(POLL_MS);
    expect(get).toHaveBeenCalledTimes(2);
  });

  it("does not poll while the tab is hidden", async () => {
    renderHook(() => useGroupOverview("g1"), { wrapper });
    await advance(0);
    setVisibility("hidden");

    await advance(5 * 60_000);

    expect(get).toHaveBeenCalledTimes(1);
  });

  it("stops polling after 30 minutes without interaction", async () => {
    renderHook(() => useGroupOverview("g1"), { wrapper });
    await advance(IDLE_STOP_MS + 1);
    const callsWhenIdle = get.mock.calls.length;

    await advance(5 * 60_000);

    expect(get).toHaveBeenCalledTimes(callsWhenIdle);
  });
});
