import { useRef } from "react";

// One key per submission: a retry of the same request reuses it, so the server can tell it
// is a repeat. A different request, or a success, starts a new key.
export function useIdempotencyKey() {
  const saved = useRef<{ request: string; key: string } | null>(null);

  return {
    headersFor(request: unknown) {
      const text = JSON.stringify(request);
      if (saved.current?.request !== text) saved.current = { request: text, key: crypto.randomUUID() };
      return { "idempotency-key": saved.current.key };
    },
    renew() {
      saved.current = null;
    },
  };
}
