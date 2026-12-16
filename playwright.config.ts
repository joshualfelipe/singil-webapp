import { defineConfig } from "@playwright/test";

// The app runs against fake Supabase and API addresses; every request is mocked in the tests
export default defineConfig({
  testDir: "e2e",
  testMatch: "*.e2e.ts",
  use: { baseURL: "http://localhost:5174" },
  webServer: {
    command: "pnpm exec vite --port 5174 --strictPort --bypass-lock",
    url: "http://localhost:5174",
    reuseExistingServer: false,
    env: {
      VITE_SUPABASE_URL: "http://localhost:54321",
      VITE_SUPABASE_ANON_KEY: "e2e-anon-key",
      VITE_API_URL: "http://localhost:8999/api/v1",
    },
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 } } },
  ],
});
