# Singil Web App

The frontend for Singil, a Splitwise-style expense splitting app, built with React, Vite and TypeScript.
Sign-in is Google through Supabase, and all data comes from `singil-api`.

## Project Structure

```plaintext
singil-webapp/
├── src/
│   ├── pages/                   # Route screens
│   ├── components/              # UI components, grouped by feature
│   ├── hooks/                   # Data hooks (queries, mutations, polling)
│   ├── api/                     # Typed API client (schema.d.ts is generated)
│   └── lib/                     # Helpers (money, dates, split math)
├── openapi/                     # Committed copy of the API's openapi.json
├── package.json                 # Dependencies and scripts (pnpm only)
└── README.md
```

## Setup

Requires Node 20 or newer.

```bash
corepack enable
pnpm install
```

Create `.env.development` in the project root:

```
VITE_API_URL=http://localhost:8000/api/v1
VITE_SUPABASE_URL=https://<your-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon / publishable key>
```

## Run the App

From the project root (the API must be running on port 8000):

```bash
pnpm dev
```

App URL: `http://localhost:5173`

Restart the dev server after editing the `.env` file.

## Run Tests

From the project root:

```bash
pnpm test
```

End-to-end tests (Playwright, mocked API, desktop and mobile widths; first run `pnpm exec playwright install chromium`):

```bash
pnpm e2e
```

Lint and build checks: `pnpm lint` and `pnpm build`. `pnpm audit` checks dependencies.

After the API changes, run `pnpm gen:api:update` (API running) to refresh the typed client.

## Deploying

`vercel.json` sets the single-page-app rewrite and the security headers, including a content-security policy. If the API uses a custom domain instead of `*.onrender.com`, add it to `connect-src` there. Set `VITE_API_URL`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the Vercel dashboard.
