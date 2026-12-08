<div align="center">

# Agentic Lab

**Building real products with AI coding agents.**

A hands-on lab for exploring agentic software development — full-stack applications,
real databases, and production-minded decisions, built end to end with AI pair programmers.

[Atelier Store](atelier-store) · [Repository structure](#repository-structure) · [Author](https://github.com/mehedi8430)

![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Postgres](https://img.shields.io/badge/Neon-Postgres-00E599?style=flat-square&logo=postgresql&logoColor=white)
![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.45-C5F74F?style=flat-square)
![Better Auth](https://img.shields.io/badge/Better_Auth-1.7-000000?style=flat-square)

</div>

---

## What is this?

Agentic Lab is where I test how far an AI coding agent can carry a real product — not a
throwaway demo, but an application with a schema, a data layer, authentication, a design
system, and the small decisions that separate a prototype from something you could ship.

Each project is built end to end, documented, and refined in public. Expect things here to
grow, change shape, and occasionally get rebuilt.

## What's inside

- **[Atelier Store](atelier-store)** — a luxury fashion e-commerce storefront built with
  Next.js 16, React 19, Neon Postgres, Drizzle ORM, Better Auth, and Tailwind CSS v4.
- **Reference material** — `Claude_Code_Guide.pdf` and `Claude_Prompts_Workflow_2026_.pdf`,
  notes and guides used while exploring agentic coding workflows.

## Atelier Store

A quietly luxurious storefront for a fictional fashion house. The catalog lives in Postgres,
the pages are rendered by the Next.js App Router, and the interface is built around an
editorial, cream-and-gold design language.

**Implemented**

- Editorial home page with hero, curated categories, stories, new arrivals, brand values,
  and a newsletter section.
- Collection browsing for women, men, leather goods, accessories, new arrivals, and sale.
- Product detail pages with an image gallery, sale pricing, stock status, and a cart
  interaction shell.
- Database-backed catalog with categories, products, images, and stock.
- Better Auth wired through a Drizzle adapter and a catch-all API route.
- Responsive layouts, semantic markup, and accessibility-minded components.
- Typography: Cormorant Garamond, DM Sans, and JetBrains Mono.

**Stack**

| Layer      | Choice                                                        |
| ---------- | ------------------------------------------------------------- |
| Framework  | Next.js 16.5 (App Router, React Compiler, Cache Components)    |
| UI         | React 19 + TypeScript 5                                       |
| Styling    | Tailwind CSS v4 via `@tailwindcss/turbopack`                  |
| Database   | Neon Postgres + Drizzle ORM                                    |
| Auth       | Better Auth 1.7                                                |
| Tooling    | ESLint 10, Drizzle Kit, tsx                                    |

### Quick start

```bash
git clone git@github.com:mehedi8430/agentic-lab.git
cd agentic-lab/atelier-store
npm install
cp .env.example .env
```

Fill in `DATABASE_URL` and `BETTER_AUTH_SECRET`, then:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000). Full setup notes, the
database schema, and every available script are in
[`atelier-store/README.md`](atelier-store/README.md).

### Status

Atelier Store is under active development. The catalog, storefront, and auth foundation are
in place. Still on the bench:

- Cart persistence and Stripe checkout
- Customer account pages
- Search and filtering
- The "Our Story" page
- Admin tooling for managing products and stock

## Repository structure

```text
agentic-lab/
├── atelier-store/                  # Luxury fashion storefront
│   ├── drizzle/                    # SQL migrations + metadata
│   ├── scripts/
│   │   └── seed.ts                 # Idempotent catalog seed
│   ├── src/
│   │   ├── app/                    # Routes and UI
│   │   ├── db/                     # Drizzle schema + client
│   │   └── lib/                    # Auth and catalog data layer
│   └── README.md                   # Project documentation
├── Claude_Code_Guide.pdf           # Agentic workflow reference
├── Claude_Prompts_Workflow_2026_.pdf
└── README.md
```

## Working principles

- **Build the real thing.** A lab is only useful if the experiments could survive contact
  with production.
- **Keep the data layer honest.** Schemas, migrations, and seed data belong in the repo.
- **Document as you go.** The README is part of the product, not an afterthought.
- **Prefer small, reviewable steps.** Each commit should tell a clear story.

---

<div align="center">

Built by [Mehedi Hasan](https://github.com/mehedi8430)

</div>
