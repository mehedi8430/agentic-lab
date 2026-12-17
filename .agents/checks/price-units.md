---
files:
  - "atelier-store/src/**/*.ts"
  - "atelier-store/src/**/*.tsx"
  - "atelier-store/scripts/**/*.ts"
---

# Prices use the right unit: cents in the database, dollars in `Product`

Prices are stored as integer cents (`products.price_cents`, `products.original_price_cents`, `priceCents` / `originalPriceCents` in Drizzle). `mapProductRow` in `src/lib/catalog.ts` divides by 100, so `Product.price` and `Product.originalPrice` from `src/lib/catalog-shared.ts` are in dollars. The two formatters expect different units:

- `formatPrice(priceCents)` expects cents.
- `formatPriceDollars(price)` expects dollars.

A change breaks this requirement when a value reaches a formatter, a comparison or a stored column in the wrong unit, for example:

- `formatPrice(product.price)` or `formatPrice(product.originalPrice)`: shows $1,450.00 as `$14.5`.
- `formatPriceDollars(product.price * 100)` or importing `formatPriceDollars as formatPrice` and then passing cents: shows the price 100 times too high.
- Writing dollars into `priceCents` (in `scripts/seed.ts` or any insert/update), or storing a fractional value in a cents column.
- Comparing dollars with cents, such as filtering `product.price` against bounds expressed in cents. `priceBands` in `catalog-shared.ts` are in dollars.
- Converting a cents value to dollars twice, or not at all, when adding a field to `mapProductRow`.

Why it matters: a wrong unit shows customers a wrong price, and filters and sorting silently return the wrong products. The types are all `number`, so TypeScript cannot catch it.

Incorrect:

```tsx
<span>{formatPrice(product.price)}</span>
```

Correct:

```tsx
<span>{formatPriceDollars(product.price)}</span>
// or, when you hold cents from the database:
<span>{formatPrice(row.priceCents)}</span>
```
