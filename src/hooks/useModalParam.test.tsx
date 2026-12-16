import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { useModalParam } from "./useModalParam";

function renderModalParam(url: string) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
  );
  return renderHook(() => useModalParam(), { wrapper });
}

describe("useModalParam", () => {
  it("reads the modal and expense from the URL", () => {
    const { result } = renderModalParam("/groups/1?modal=edit-expense&expense=42");

    expect(result.current.modal).toBe("edit-expense");
    expect(result.current.expenseId).toBe("42");
  });

  it("opens a modal with extra params and closes it again", () => {
    const { result } = renderModalParam("/groups/1");

    act(() => result.current.open("edit-expense", { expense: "7" }));
    expect(result.current.modal).toBe("edit-expense");
    expect(result.current.expenseId).toBe("7");

    act(() => result.current.close());
    expect(result.current.modal).toBeNull();
    expect(result.current.expenseId).toBeNull();
  });
});
