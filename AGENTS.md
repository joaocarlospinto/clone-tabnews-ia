# AGENTS.md

Guidance for AI agents working in this repository.

## Project

A clone of https://tabnews.com.br built for the https://curso.dev course, implemented with AI agents. The user communicates in Portuguese (pt-BR).

## Commands

- `npm run dev` — dev server on port 3000
- `npm run build` — production build
- `npm run start` — serve the production build

## Architecture

- Next.js using the **Pages Router** (`pages/`), not the App Router. Plain JavaScript, no TypeScript.
- The Next.js version is pinned exactly in `package.json` (no `^` or `~`).
- `package.json` must not have `"type": "commonjs"` — it breaks the Turbopack build of ES-module pages.
