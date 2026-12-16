import type { Session } from "@supabase/supabase-js";
import { createContext } from "react";

export type SessionState = {
  session: Session | null;
  loading: boolean;
};

export const SessionContext = createContext<SessionState>({ session: null, loading: true });
