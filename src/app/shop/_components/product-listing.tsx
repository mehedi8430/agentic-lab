"use client";

import { useId, useMemo, useState } from "react";
import {
  availableSizes,
  getCollectionProducts,
  priceBands,
  type PriceBandId,
  type ShopViewSlug,
  type Size,
} from "@/lib/catalog";
import { ProductCard } from "./product-card";

type SortOption = "featured" | "newest" | "price-asc" | "price-desc";

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

type ProductListingProps = {
  collection: ShopViewSlug;
};

export function ProductListing({ collection }: ProductListingProps) {
  const [selectedSizes, setSelectedSizes] = useState<Size[]>([]);
  const [priceBandId, setPriceBandId] = useState<PriceBandId | null>(null);
  const [sort, setSort] = useState<SortOption>("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filterPanelId = useId();
  const sortId = useId();

  const collectionProducts = useMemo(
    () => getCollectionProducts(collection),
    [collection],
  );

  const visibleProducts = useMemo(() => {
    const band = priceBands.find((item) => item.id === priceBandId);

    const filtered = collectionProducts.filter((product) => {
      const matchesSize =
        selectedSizes.length === 0 ||
        product.sizes.some((size) => selectedSizes.includes(size));
      const matchesPrice =
        !band ||
        (product.price >= band.min &&
          (band.max === null || product.price < band.max));

      return matchesSize && matchesPrice;
    });

    switch (sort) {
      case "newest":
        return [...filtered].sort(
          (a, b) =>
            new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime(),
        );
      case "price-asc":
        return [...filtered].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...filtered].sort((a, b) => b.price - a.price);
      default:
        return filtered;
    }
  }, [collectionProducts, priceBandId, selectedSizes, sort]);

  const activeFilterCount = selectedSizes.length + (priceBandId ? 1 : 0);

  function toggleSize(size: Size) {
    setSelectedSizes((current) =>
      current.includes(size)
        ? current.filter((item) => item !== size)
        : [...current, size],
    );
  }

  function togglePriceBand(id: PriceBandId) {
    setPriceBandId((current) => (current === id ? null : id));
  }

  function clearFilters() {
    setSelectedSizes([]);
    setPriceBandId(null);
  }

  return (
    <div>
      <div className="flex flex-col gap-3 border-b border-border py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p
          className="caption whitespace-nowrap text-taupe"
          aria-live="polite"
          aria-atomic="true"
        >
          {visibleProducts.length}{" "}
          {visibleProducts.length === 1 ? "Piece" : "Pieces"}
        </p>

        <div className="flex items-center justify-between gap-4 sm:justify-start sm:gap-8">
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            aria-controls={filterPanelId}
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest transition-colors hover:text-gold"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              {!filtersOpen && <line x1="12" y1="4" x2="12" y2="20" />}
              <line x1="4" y1="12" x2="20" y2="12" />
            </svg>
            Filter
            {activeFilterCount > 0 && (
              <span className="text-taupe">({activeFilterCount})</span>
            )}
          </button>

          <div className="relative flex items-center">
            <label htmlFor={sortId} className="visually-hidden">
              Sort products
            </label>
            <select
              id={sortId}
              value={sort}
              onChange={(event) => setSort(event.target.value as SortOption)}
              className="cursor-pointer appearance-none bg-transparent pr-5 text-xs font-medium uppercase tracking-widest text-black transition-colors hover:text-gold"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="pointer-events-none absolute right-0"
              aria-hidden="true"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>
      </div>

      {filtersOpen && (
        <div
          id={filterPanelId}
          role="region"
          aria-label="Product filters"
          className="border-b border-border py-8 md:py-10"
        >
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:gap-20">
            <fieldset>
              <legend className="mb-4 text-xs font-medium uppercase tracking-widest text-charcoal">
                Size
              </legend>
              <div className="flex flex-wrap gap-2">
                {availableSizes.map((size) => {
                  const selected = selectedSizes.includes(size);

                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => toggleSize(size)}
                      aria-pressed={selected}
                      className={`min-w-12 border px-3.5 py-2 text-xs uppercase tracking-wider transition-colors ${
                        selected
                          ? "border-black bg-black text-white"
                          : "border-border text-charcoal hover:border-black hover:text-black"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-4 text-xs font-medium uppercase tracking-widest text-charcoal">
                Price
              </legend>
              <div className="flex flex-wrap gap-2">
                {priceBands.map((band) => {
                  const selected = priceBandId === band.id;

                  return (
                    <button
                      key={band.id}
                      type="button"
                      onClick={() => togglePriceBand(band.id)}
                      aria-pressed={selected}
                      className={`border px-3.5 py-2 text-xs uppercase tracking-wider transition-colors ${
                        selected
                          ? "border-black bg-black text-white"
                          : "border-border text-charcoal hover:border-black hover:text-black"
                      }`}
                    >
                      {band.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <div className="mt-8 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={clearFilters}
              disabled={activeFilterCount === 0}
              className="text-xs uppercase tracking-widest underline underline-offset-4 transition-colors hover:text-gold disabled:opacity-40 disabled:no-underline"
            >
              Clear all
            </button>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="text-xs font-medium uppercase tracking-widest transition-colors hover:text-gold"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {visibleProducts.length > 0 ? (
        <ul
          aria-label="Products"
          className="grid grid-cols-2 gap-x-4 gap-y-10 pt-10 md:grid-cols-3 md:gap-x-6 lg:gap-x-8 lg:pt-12 xl:grid-cols-4 lg:gap-y-14"
        >
          {visibleProducts.map((product, index) => (
            <li key={product.slug} className="min-w-0">
              <ProductCard product={product} priority={index < 4} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="border-b border-border py-24 text-center">
          <p className="heading-4">No pieces found</p>
          <p className="body-sm mx-auto mt-3 max-w-sm text-taupe">
            Try removing a filter to return to the full edit.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-8 text-xs uppercase tracking-widest underline underline-offset-4 transition-colors hover:text-gold"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
