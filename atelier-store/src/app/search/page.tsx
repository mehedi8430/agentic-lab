import { getAllProducts } from "@/lib/catalog";
import { SearchView } from "./_components/search-view";
import { SiteFooter } from "@/app/_components/site-footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search Collection | Atelier Store",
  description: "Search across ready-to-wear, leather goods, and accessories.",
};

// Dynamic route - prevents prerendering since searchParams is dynamic
export const instant = false;

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const resolvedSearchParams = await searchParams;
  const initialQuery = resolvedSearchParams.q || "";
  const products = await getAllProducts();

  return (
    <>
      <SearchView products={products} initialQuery={initialQuery} />
      <SiteFooter />
    </>
  );
}
