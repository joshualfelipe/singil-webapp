import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { isApiStatus, isClientError } from "@/api/errors";
import { supabase } from "@/lib/supabase";

export const SESSION_EXPIRED_KEY = "singil.session_expired";

// A 401 means the token is no longer valid: sign out so the route guard shows /login
export function handleUnauthorized(error: unknown) {
  if (!isApiStatus(error, 401)) return;
  sessionStorage.setItem(SESSION_EXPIRED_KEY, "1");
  supabase.auth.signOut();
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleUnauthorized }),
  mutationCache: new MutationCache({ onError: handleUnauthorized }),
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => failureCount < 1 && !isClientError(error),
      refetchOnWindowFocus: true,
    },
  },
});
