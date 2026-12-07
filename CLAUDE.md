# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## Commands

- **Development:** `npm run dev` starts the Next.js development server.
- **Database:**
  - `npx drizzle-kit generate` to generate migration files based on changes in `src/lib/schema.ts`.
  - `npx drizzle-kit migrate` to apply migrations to the database.
  - `npx drizzle-kit studio` to visualize the database schema and data.
- **Build/Lint:** `npm run build` for production builds, `npm run lint` for linting.

## Architecture & Structure

- **Framework:** Next.js 16.5 (App Router) with React 19.
- **Styling:** Tailwind CSS v4 (using `@tailwindcss/turbopack`).
- **Database:** Drizzle ORM with Neon (Postgres) — connection in `src/lib/db.ts`.
- **Authentication:** `better-auth` v1.7 configured in `src/lib/auth.ts` with Drizzle adapter.
- **Key Directories:**
  - `src/app/api/auth/[...auth]/`: Contains the `better-auth` route handler.
  - `src/lib/`: Core config — `db.ts` (database), `auth.ts` (auth), `schema.ts` (Drizzle schema — currently empty).

## Development Guidelines

- Always check `src/lib/schema.ts` before adding new database tables or fields.
- Keep secrets in environment variables; never commit actual credentials.
- When creating new features, follow the existing Next.js App Router patterns.
- The database schema is currently empty — define tables in `src/lib/schema.ts` before running `drizzle-kit generate`.