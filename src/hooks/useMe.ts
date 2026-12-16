import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/errors";

export const ME_KEY = ["me"];

// One request returns the profile and all my groups with my net balance
export function useMe() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: async () => unwrap(await api.GET("/api/v1/me")),
  });
}
