# Atelier Store

A luxury fashion e-commerce storefront — editorial by design, database-backed by default.

Built with **Next.js 16**, **React 19**, **Neon Postgres**, **Drizzle ORM**, **Better Auth**,
and **Tailwind CSS v4**.

> Part of [Agentic Lab](../README.md).

---

## Overview

Atelier Store is a storefront for a fictional fashion house. It pairs a quiet, editorial
visual language with a real catalog: categories, products, stock levels, and product imagery
are stored in Postgres and queried on the server. The result is a storefront that looks like
a brand and behaves like an application.

The project is an exploration of what a production-minded e-commerce build looks like when
it is designed and implemented with AI coding agents — schema first, typed end to end, and
documented alongside the code.

## Features

### Implemented

- **Editorial home page** — full-bleed hero, curated categories, editorial stories, latest
  products, brand values, and a newsletter section.
- **Collection browsing** — all pieces, women, men, leather goods, accessories, new arrivals,
  and sale views at `/shop` and `/shop/[category]`.
- **Product detail pages** — image gallery with thumbnails, sale pricing, stock status, and
  an add-to-cart interaction shell.
- **Database-backed catalog** — categories, products, images, and stock in Neon Postgres,
  with an idempotent seed script.
- **Auth foundation** — Better Auth configured with the Drizzle adapter and exposed through
  a catch-all route at `/api/auth/[...auth]`.
- **Design system** — Tailwind CSS v4 tokens, a cream-and-gold palette, Cormorant Garamond,
  DM Sans, and JetBrains Mono, plus responsive layouts and accessibility-minded components.
- **Static generation** — product and collection routes provide `generateStaticParams`, and
  the catalog data layer is marked `server-only`.

### Not built yet

- Cart persistence and Stripe checkout
- Customer account pages
- Search and filtering
- The "Our Story" page
- Admin tooling for products and stock

The header links to `/search`, `/account`, `/cart`, and `/about`; those routes are part of
the roadmap and are not implemented yet.

## Tech stack

| Layer      | Choice                                                          |
| ---------- | --------------------------------------------------------------- |
| Framework  | Next.js 16.5 (App Router, React Compiler, Cache Components)      |
| UI         | React 19.3 + TypeScript 5                                       |
| Styling    | Tailwind CSS v4 via `@tailwindcss/turbopack`                    |
| Database   | Neon Postgres (`@neondatabase/serverless`) + Drizzle ORM         |
| Auth       | Better Auth 1.7 with the Drizzle adapter                        |
| Images     | `next/image` with remote Unsplash patterns                      |
| Tooling    | ESLint 10, Drizzle Kit, tsx                                      |

## Getting started

### Prerequisites

- Node.js 20.9 or newer
- npm
- A Neon Postgres database (or any Postgres database with a connection string)

### 1. Install dependencies

```bash
git clone git@github.com:mehedi8430/agentic-lab.git
cd agentic-lab/atelier-store
npm install
```

### 2. Configure the environment

```bash
cp .env.example .env
```

Fill in the values:

| Variable                  | Required | Purpose                                                        |
| ------------------------- | -------- | -------------------------------------------------------------- |
| `DATABASE_URL`            | Yes      | Neon pooled Postgres connection string                         |
| `BETTER_AUTH_SECRET`      | Yes      | Auth signing secret — generate with `openssl rand -base64 32`  |
| `BETTER_AUTH_URL`         | Yes      | Base URL for Better Auth (`http://localhost:3000` in dev)     |
| `NEXT_PUBLIC_APP_URL`     | Recommended | Public app URL, reserved for client-side links              |
| `STRIPE_SECRET_KEY`       | No       | Reserved for checkout — not wired up yet                       |
| `STRIPE_WEBHOOK_SECRET`   | No       | Reserved for checkout webhooks — not wired up yet              |

### 3. Prepare the database

Apply the committed migrations, then seed the catalog:

```bash
npm run db:migrate
npm run db:seed
```

For quick schema iteration during development, `npm run db:push` syncs the Drizzle schema
directly to the database without generating a migration. Prefer `db:generate` +
`db:migrate` for changes you intend to keep.

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command              | Description                                              |
| -------------------- | -------------------------------------------------------- |
| `npm run dev`        | Start the Next.js development server                     |
| `npm run build`      | Create a production build                                |
| `npm run start`      | Serve the production build                               |
| `npm run lint`       | Run ESLint                                               |
| `npm run db:generate`| Generate a migration from changes to `src/db/schema.ts`  |
| `npm run db:migrate` | Apply pending migrations                                 |
| `npm run db:push`    | Push the schema directly to the database                 |
| `npm run db:studio`  | Open Drizzle Studio                                      |
| `npm run db:seed`    | Seed categories, products, stock, and images             |

## Project structure

```text
atelier-store/
├── drizzle/                        # SQL migrations + Drizzle metadata
├── public/                         # Static assets
├── scripts/
│   └── seed.ts                     # Idempotent catalog seed
├── src/
│   ├── app/
│   │   ├── _components/            # Home sections + site chrome
│   │   ├── api/auth/[...auth]/     # Better Auth handler
│   │   ├── product/[slug]/         # Product detail route + view
│   │   ├── shop/                   # Shop listing + collection routes
│   │   ├── globals.css             # Tailwind v4 theme + design tokens
│   │   ├── layout.tsx              # Fonts, metadata, global shell
│   │   └── page.tsx                # Home page
│   ├── db/
│   │   ├── db.ts                   # Neon + Drizzle client
│   │   └── schema.ts               # Tables and inferred types
│   └── lib/
│       ├── auth.ts                 # Better Auth configuration
│       ├── catalog.ts              # Server-only catalog queries
│       └── catalog-shared.ts       # Client-safe types + static collection data
├── drizzle.config.ts
├── next.config.ts
└── package.json
```

### Data flow

- `src/lib/catalog.ts` imports `server-only` and is the only module that queries the
  database. It exposes functions such as `getAllProducts`, `getProductBySlug`, and
  `getCollectionProducts`.
- `src/lib/catalog-shared.ts` holds client-safe types, collection metadata, price formatting,
  and static category data. Keep database imports out of this file.
- Server components fetch data and pass plain objects to client components such as the
  product detail view and product listing.

## Database

### Tables

| Table        | Purpose                                                                 |
| ------------ | ----------------------------------------------------------------------- |
| `categories` | Storefront collections: women, men, leather, accessories                |
| `products`   | Name, slug, category, pricing, sale price, description, arrival date    |
| `stock`      | One-to-one stock quantity per product                                   |
| `images`     | Product gallery images with ordering and a primary-image flag           |

### Conventions

- UUID primary keys.
- `snake_case` column names with `camelCase` TypeScript fields.
- Prices stored as integer cents (`price_cents`, `original_price_cents`).
- Stock is a simple integer quantity.
- A product belongs to a category, has many images, and has one stock record.
- Deleting a product cascades to its stock and images.

The seed script inserts 4 categories and 16 products, gives every product a stock quantity,
and replaces product images on each run. Categories and products are upserted by slug, so the
script is safe to re-run.

## Design notes

- **Typography** — Cormorant Garamond for display, DM Sans for body copy, JetBrains Mono for
  small technical labels. Loaded with `next/font/google` in `src/app/layout.tsx`.
- **Palette** — cream, black, gold, sand, taupe, and charcoal tokens defined in
  `src/app/globals.css`.
- **Imagery** — product photography comes from Unsplash and is allowed through
  `next.config.ts` remote patterns. Swap the seed URLs for your own assets when adapting the
  project.
- **Rendering** — React Compiler, Cache Components, and Partial Prefetching are enabled in
  `next.config.ts`. Product and collection routes set `instant = false` to opt out of
  instant-navigation validation while their data is read from Postgres.
- **Accessibility** — skip link, landmark structure, labelled navigation, descriptive image
  alt text, and visible focus styles are part of the UI foundation.

## Roadmap

1. Persist the cart and connect checkout with Stripe.
2. Add customer authentication flows and account pages.
3. Implement search, category filters, and price bands.
4. Build the "Our Story" page.
5. Add admin tooling for products, images, and stock.
6. Add automated tests for catalog queries and checkout flows.

---

<div align="center">

Part of [Agentic Lab](../README.md) · Built by [Mehedi Hasan](https://github.com/mehedi8430)

</div>
