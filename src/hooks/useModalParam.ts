import { useSearchParams } from "react-router";

// Modal state lives in the URL (?modal=add-expense&expense=<id>) so links work
const MODAL_KEYS = ["modal", "expense", "with", "payment"];

export function useModalParam() {
  const [params, setParams] = useSearchParams();

  function open(name: string, extra: Record<string, string> = {}) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set("modal", name);
      Object.entries(extra).forEach(([key, value]) => next.set(key, value));
      return next;
    });
  }

  function close() {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        MODAL_KEYS.forEach((key) => next.delete(key));
        return next;
      },
      { replace: true },
    );
  }

  return { modal: params.get("modal"), expenseId: params.get("expense"), withUser: params.get("with"), paymentId: params.get("payment"), open, close };
}
