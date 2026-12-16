import createClient, { type Middleware } from "openapi-fetch";
import type { paths } from "@/api/schema";
import { supabase } from "@/lib/supabase";

// VITE_API_URL ends with /api/v1, but the generated paths already include it
const baseUrl = new URL(import.meta.env.VITE_API_URL).origin;

export const withAuthToken: Middleware = {
  async onRequest({ request }) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) request.headers.set("Authorization", `Bearer ${token}`);
    return request;
  },
};

export const api = createClient<paths>({ baseUrl });
api.use(withAuthToken);
