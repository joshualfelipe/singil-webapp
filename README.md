# Singil Web App

The frontend for Singil, an expense splitting app, built with React, Vite and TypeScript.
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
├── e2e/                         # Playwright tests
├── vercel.json                  # Vercel deployment
└── package.json                 # Dependencies and scripts (pnpm only)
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

## Admin

Admins are set by the API's `ADMIN_EMAILS`; the web app needs no env var because `/me` returns `is_admin`. Admins see an Admin link in the header.

- `/admin` lists and searches all groups, or paste a group link
- `/admin/groups/:id` shows the ledger, balances and activity, and lets admins add expenses, record payments, manage members, rename, and View as a member
- Opening `/groups/:id` as an admin redirects to the admin view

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

Lint and build checks: `pnpm lint` and `pnpm build`.

After the API changes, run `pnpm gen:api:update` (API running) to refresh the typed client.
