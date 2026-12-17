// Low-load polling rules for the open group screen (spec 7.5)
export const POLL_MS = 10_000;
export const MAX_BACKOFF_MS = 60_000;
export const IDLE_STOP_MS = 30 * 60_000;
const JITTER = 0.1;
const MAX_DOUBLINGS = 3;

// 10 s normally, doubling per consecutive failure up to 1 min, with +/-10% jitter
export function pollDelay(failureCount: number, random: () => number = Math.random): number {
  const base = Math.min(POLL_MS * 2 ** Math.min(failureCount, MAX_DOUBLINGS), MAX_BACKOFF_MS);
  const jitter = 1 + (random() * 2 - 1) * JITTER;
  return Math.round(base * jitter);
}
