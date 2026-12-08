# AGENTS.md

Guidance for AI coding agents working in this repository. Atelier Store is a luxury fashion e-commerce storefront.

## Commands

- **Development:** `npm run dev` starts the Next.js development server.
- **Database:**
  - `npx drizzle-kit generate` to generate migration files based on changes in `src/db/schema.ts`.
  - `npx drizzle-kit migrate` to apply migrations to the database.
  - `npx drizzle-kit studio` to visualize the database schema and data.
- **Build/Lint:** `npm run build` for production builds, `npm run lint` for linting.

## Architecture & Structure

- **Framework:** Next.js 16.5 (App Router) with React 19.
- **Styling:** Tailwind CSS v4 (using `@tailwindcss/turbopack`).
- **Database:** Drizzle ORM with Neon (Postgres) — connection in `src/db/db.ts`, schema in `src/db/schema.ts`.
- **Authentication:** `better-auth` v1.7.

## Database Conventions

- **Schema:** UUIDs for IDs, snake_case for column names, camelCase for TypeScript fields.
- **Prices:** Stored as integer cents (`price_cents`).
- **Relationships:** `products` belongs to `categories`, has many `images`, and has one `stock` record.
- **Stock:** Simple integer `quantity` in `stock` table.
- **Images:** Separate `images` table for product galleries.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
