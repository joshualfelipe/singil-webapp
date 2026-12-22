import type { ReactNode } from "react";
import { ViewAsContext } from "@/lib/viewAs";

export function ViewAsProvider({ memberId, children }: { memberId: string; children: ReactNode }) {
  return <ViewAsContext.Provider value={{ memberId }}>{children}</ViewAsContext.Provider>;
}
