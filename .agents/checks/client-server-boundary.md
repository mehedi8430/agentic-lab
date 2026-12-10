---
files:
  - "atelier-store/src/**/*.ts"
  - "atelier-store/src/**/*.tsx"
---

# Database code stays out of client bundles

Atelier Store keeps every Drizzle query in `src/lib/catalog.ts`, which starts with `import 'server-only'`. Client-safe types, static collections and price helpers live in `src/lib/catalog-shared.ts`. Client components must only reach the client-safe module.

A change breaks this requirement when any of these is true:

- A file with `"use client"`, or any module it imports directly or indirectly, imports `@/lib/catalog`, `@/lib/auth`, `src/db/db.ts` or `src/db/schema.ts`. Indirect imports count: `src/app/shop/_components/product-card.tsx` has no `"use client"`, but `product-listing.tsx` (a client component) imports it, so it runs on the client too.
- `src/lib/catalog-shared.ts` gains an import of the database, the schema, `server-only`, `@/lib/catalog`, or anything that reads server secrets such as `process.env.DATABASE_URL`.
- `import 'server-only'` is removed from `src/lib/catalog.ts`, or a new module that queries `db` is added without it.

Why it matters: `src/db/db.ts` reads `DATABASE_URL` and throws when it is missing, so pulling it into a client bundle either breaks the build or the page, or leaks server code to the browser. `server-only` only protects modules that declare it, so shared helpers must not depend on server modules.

Incorrect, in a component rendered by a client component:

```tsx
import { formatPrice, type Product } from "@/lib/catalog";
```

Correct:

```tsx
import { formatPrice, type Product } from "@/lib/catalog-shared";
```

Server components such as `src/app/shop/page.tsx` may import `@/lib/catalog` and pass plain data down to client components as props.
