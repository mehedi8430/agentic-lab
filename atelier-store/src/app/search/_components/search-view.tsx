"use client";

import { useState, useMemo, useTransition, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SearchInput } from "./search-input";
import { SearchResults } from "./search-results";
import { type ProductWithImages } from "@/lib/catalog-shared";

let recentSearchesCache: string[] | null = null;
let recentSearchesCacheKey: string | null = null;

function subscribeRecentSearches(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getRecentSearchesSnapshot(): string[] {
  const key = localStorage.getItem("recentSearches") || "";
  if (recentSearchesCache !== null && recentSearchesCacheKey === key) {
    return recentSearchesCache;
  }
  try {
    const parsed = key ? JSON.parse(key) : [];
    recentSearchesCache = parsed;
    recentSearchesCacheKey = key;
    return parsed;
  } catch {
    recentSearchesCache = [];
    recentSearchesCacheKey = key;
    return [];
  }
}

const emptyRecentSearches: string[] = [];
function getServerSnapshot(): string[] {
  return emptyRecentSearches;
}

export function SearchView({
  products: initialProducts,
  initialQuery,
}: {
  products: ProductWithImages[];
  initialQuery: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [, forceUpdate] = useState(0);
  const router = useRouter();

  // Use useSyncExternalStore for hydration-safe localStorage synchronization
  const recentSearches = useSyncExternalStore(
    subscribeRecentSearches,
    getRecentSearchesSnapshot,
    getServerSnapshot
  );

  const addToRecentSearches = (searchQuery: string) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    const current = getRecentSearchesSnapshot();
    const updated = [
      trimmed,
      ...current.filter((s) => s !== trimmed),
    ].slice(0, 5);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
    recentSearchesCache = updated;
    recentSearchesCacheKey = JSON.stringify(updated);
    forceUpdate((v) => v + 1);
  };

  const handleSearch = (searchQuery: string) => {
    setQuery(searchQuery);
    addToRecentSearches(searchQuery);
    startTransition(() => {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    });
    setIsOpen(false);
  };

  const filteredProducts = useMemo(() => {
    if (!query.trim()) return initialProducts;
    const searchTerms = query.toLowerCase().split(" ").filter(Boolean);
    return initialProducts.filter((product) => {
      const searchableText =
        `${product.name} ${product.description} ${product.category}`.toLowerCase();
      return searchTerms.every((term) => searchableText.includes(term));
    });
  }, [query, initialProducts]);

  return (
    <div className="bg-white min-h-screen">
      <header className="border-b border-border bg-cream">
        <div className="container container--2xl pb-12 pt-10 text-center md:pb-16 md:pt-14">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.2em] text-taupe">
              <li>
                <Link href="/" className="transition-colors hover:text-gold">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">Search</li>
            </ol>
          </nav>

          <p className="overline mb-4">Search Collection</p>
          <h1 className="heading-2 mb-6 text-balance">Find Your Piece</h1>
          <p className="body-base mx-auto max-w-2xl text-pretty text-taupe">
            Search across ready-to-wear, leather goods, and accessories by name,
            description, or category.
          </p>

          <SearchInput
            value={query}
            onChange={setQuery}
            onSubmit={handleSearch}
            onFocus={() => setIsOpen(true)}
            onBlur={() => setTimeout(() => setIsOpen(false), 200)}
            isOpen={isOpen}
            recentSearches={recentSearches}
            onRecentSearchClick={handleSearch}
          />
        </div>
      </header>

      <section
        aria-label="Search results"
        className={`container container--2xl py-12 md:py-16 transition-opacity duration-200 ${
          isPending ? "opacity-60" : "opacity-100"
        }`}
      >
        <SearchResults
          products={filteredProducts}
          query={query}
          totalProducts={initialProducts.length}
        />
      </section>
    </div>
  );
}
