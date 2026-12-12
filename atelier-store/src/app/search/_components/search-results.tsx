"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ProductCard } from "@/app/shop/_components/product-card";
import { type ProductWithImages } from "@/lib/catalog-shared";

interface SearchResultsProps {
  products: ProductWithImages[];
  query: string;
  totalProducts: number;
}

export function SearchResults({
  products,
  query,
  totalProducts,
}: SearchResultsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = useMemo(() => {
    const cats = products.map((p) => p.category).filter(Boolean);
    return Array.from(new Set(cats)).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "all") return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const hasResults = filteredProducts.length > 0;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <p className="body-sm text-taupe">
            {query
              ? `Showing ${filteredProducts.length} of ${totalProducts} results for “${query}”`
              : `${totalProducts} products available`}
          </p>
        </div>

        {categories.length > 0 && (
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter by category"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.1em] rounded-full transition-all ${
                selectedCategory === "all"
                  ? "bg-gold text-white shadow-sm"
                  : "bg-white border border-border text-taupe hover:bg-cream hover:border-gold"
              }`}
              aria-pressed={selectedCategory === "all"}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.1em] rounded-full transition-all ${
                  selectedCategory === category
                    ? "bg-gold text-white shadow-sm"
                    : "bg-white border border-border text-taupe hover:bg-cream hover:border-gold"
                }`}
                aria-pressed={selectedCategory === category}
              >
                {category}
              </button>
            ))}
          </div>
        )}
      </div>

      {hasResults ? (
        <ul
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          role="list"
        >
          {filteredProducts.map((product) => (
            <li key={product.slug} className="group">
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="text-center py-16 md:py-24">
          <p className="body-lg text-taupe mb-4">
            {query
              ? `No products found for “${query}”`
              : "No products available"}
          </p>
          {query && (
            <Link href="/search" className="btn btn--secondary">
              Clear Search
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
