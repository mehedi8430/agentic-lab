# AGENTS.md

Guidance for AI coding agents working in this repository. Atelier Store is a luxury fashion e-commerce storefront.

## Commands

- `npm run dev` — start the Next.js dev server (Turbopack).
- `npm run build` — production build; `npm run lint` — lint.
- `npm run db:generate` / `db:migrate` / `db:push` / `db:studio` — Drizzle Kit for the schema in `src/lib/schema.ts`. Note: `drizzle.config.ts` points at `./lib/schema.ts`; fix that path if DB commands fail.

## Architecture & Structure

- **Stack:** Next.js 16.5 App Router, React 19, TypeScript; imports use `@/*` → `src/*`.
- **UI:** Tailwind CSS v4 via the `@tailwindcss/turbopack` loader in `next.config.ts`; design tokens in `src/app/globals.css`; fonts via `next/font` in `src/app/layout.tsx`.
- **Storefront:** static catalog in `src/lib/catalog.ts`; routes in `src/app/shop/` (all + `[category]` collections) and `src/app/product/[slug]/`; shared home sections in `src/app/_components/`.
- **Backend:** Drizzle ORM + Neon Postgres (`src/lib/db.ts`), schema in `src/lib/schema.ts` (currently empty); better-auth with the Drizzle adapter (`src/lib/auth.ts`), handler at `src/app/api/auth/[...auth]/route.ts`.
- **Next config:** `cacheComponents`, `partialPrefetching`, and `reactCompiler` are enabled; Unsplash is allowlisted for `next/image`.

## Development Guidelines

- Define tables and fields in `src/lib/schema.ts` before generating migrations.
- Keep secrets in environment variables (`.env`, documented in `.env.example`); never commit credentials.
- Follow existing App Router and component patterns; use the `@/` import alias.
- Verify changes with `npm run lint` and `npm run build`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
