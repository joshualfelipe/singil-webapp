# Singil Web App

React frontend for Singil, a Splitwise-style expense splitting app (PHP only, Asia/Manila time).
Vite + TypeScript + Tailwind + shadcn/ui + TanStack Query. Sign-in is Google through Supabase; all data
comes from the Singil API (`singil-api`). The product spec is `singil-spec.md` in the `Singil/` folder.

## Layout

```
src/pages/        route screens (login, groups list, group dashboard)
src/components/   UI, grouped by feature (group, expense, settle, ...) plus shadcn primitives
src/hooks/        data hooks (queries, mutations, polling, modal state)
src/api/          typed API client generated from the API's OpenAPI (schema.d.ts is generated)
src/lib/          helpers (money, dates in Manila time, split math, polling)
openapi/          committed copy of the API's openapi.json (openapi.lock.json)
```

## Requirements

- Node 20 or newer
- pnpm (this repo is pnpm only; never use npm or yarn)
- The Singil API running on http://localhost:8000 (see the `singil-api` README)

## Run locally

```bash
cd singil-webapp
corepack enable            # one time; uses the pnpm version pinned in package.json
pnpm install

# create your env file (git-ignored), see "Environment variables"
touch .env.development

pnpm dev                   # http://localhost:5173
```

**After editing `.env.development`, stop and restart `pnpm dev`:** Vite reads env files only at startup.
If the page is blank, check the browser console; a missing `VITE_SUPABASE_*` value throws an error on load.

## Environment variables

`.env.development` (for `pnpm dev`) and `.env.production` (for builds). All three are public, so no secrets here:

```
VITE_API_URL=http://localhost:8000/api/v1
VITE_SUPABASE_URL=https://<your-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon / publishable key>
```

Use the **anon / publishable** key only. Never put the service-role or secret key in this repo.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | start the dev server on port 5173 |
| `pnpm build` | type-check and build to `dist/` |
| `pnpm preview` | serve the production build locally |
| `pnpm lint` | ESLint |
| `pnpm test` | run all tests once (Vitest + Testing Library) |
| `pnpm exec vitest` | tests in watch mode |
| `pnpm exec vitest run src/lib/split.test.ts` | one test file |
| `pnpm gen:api:update` | download the API's OpenAPI (API must be running) and regenerate `src/api/schema.d.ts` |
| `pnpm gen:api` | regenerate types from the committed lock file only |

Tests use mocks and need neither the API nor any `.env` file.

## Keeping the API types in sync

When the backend adds or changes an endpoint, start the API, then run `pnpm gen:api:update` and commit
`openapi/openapi.lock.json` and `src/api/schema.d.ts` as `chore(api-client): update openapi lock`.
If the build then fails, the frontend needs updating for the new API shape.

## Before every commit

```bash
pnpm lint && pnpm test && pnpm build
```

Commits are Conventional Commits (`type(scope): subject`), checked by commitlint through a husky hook
(installed by `pnpm install`). Add or upgrade dependencies as their own `chore(deps)` commit, including `pnpm-lock.yaml`.
Work on the `dev` branch; `main` changes only through a pull request.
