# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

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
