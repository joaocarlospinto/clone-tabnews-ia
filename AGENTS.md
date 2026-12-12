# AGENTS.md

Guidance for AI agents working in this repository.

## Project

A clone of https://tabnews.com.br built for the https://curso.dev course, implemented with AI agents. The user communicates in Portuguese (pt-BR).

## Commands

- `npm run dev` — dev server on port 3000
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — run ESLint
- `npm run format` — format all files with Prettier
- `npm run format:check` — check formatting without writing
- `npm test` — start the database, make a production build, then run the Vitest tests against them (needs Docker)

## Database

- Local PostgreSQL 19.0 runs in Docker, defined in `compose.yaml`: `docker compose up -d` starts it, `docker compose down` stops it and keeps the data (`down -v` erases it). It listens only on `localhost:5432`.
- Credentials live in `.env.development` (local development only, never real secrets), used by the container and loaded automatically by `next dev`. The container only applies them when the data volume is first created.

- `infra/database.js` is the only place that connects to the database: use `query()`, or `getNewClient()` when a connection must stay open (and close it with `end()`).
- `next start` does not load `.env.development`, so production needs the `POSTGRES_*` variables set in its environment.

## Testing

- **Every route must have an E2E test**, for pages and API routes alike. The test makes HTTP requests to the real running server, which uses the real database; never mock either one. Add it in the same change that creates the route.
- Test paths mirror the route: `pages/api/v1/status.js` is tested by `tests/api/v1/status.test.js`.
- Vitest is configured in `vitest.config.mjs`; tests live in `tests/**/*.test.js`.
- `tests/global-setup.js` starts `next start` on port 3001 before the tests with the variables from `.env.development`, waits until it answers, shares the URL with `provide("baseUrl")` (read it in tests with `inject("baseUrl")`), and shuts the server down at the end, even when tests fail. It needs a previous `next build`, which `npm test` runs.

## Linting and formatting

- ESLint uses the flat config in `eslint.config.mjs`, following the official Next.js docs: `eslint-config-next/core-web-vitals` plus `eslint-config-prettier/flat` to turn off rules that conflict with Prettier. `next lint` was removed in Next.js 16; use the ESLint CLI.
- `@vitest/eslint-plugin` applies its `recommended` rules to `tests/**/*.test.js` only.
- Prettier runs with its default options (no `.prettierrc`). `.prettierignore` excludes `.agents`, `.claude` and `skills-lock.json` (vendored third-party skill files); `.gitignore` entries are ignored automatically.
- A Husky `pre-commit` hook (`.husky/pre-commit`) runs lint-staged, configured in the `lint-staged` key of `package.json`: staged JS files go through `eslint --max-warnings=0` (warnings also block the commit) and then `prettier --write`; other staged files go through `prettier --write --ignore-unknown`. Formatting is fixed automatically and re-staged; lint problems and unparseable files abort the commit. Husky is activated by the `prepare` script on `npm install`.
- The GitHub Actions workflow `.github/workflows/linting.yaml` runs on every pull request with three parallel jobs: `ESLint` (`npm run lint -- --max-warnings=0`), `Prettier` (`npm run format:check`) and `Vitest` (`npm test`), on Node 24.
- Before finishing a change, run `npm run format` and `npm run lint`.
- Dev dependencies are pinned to exact versions, like `next` (install with `npm i -D --save-exact`).

## Architecture

- Next.js using the **Pages Router** (`pages/`), not the App Router. Plain JavaScript, no TypeScript.
- The Next.js version is pinned exactly in `package.json` (no `^` or `~`).
- `package.json` must not have `"type": "commonjs"` — it breaks the Turbopack build of ES-module pages.
