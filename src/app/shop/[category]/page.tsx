import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { collections, getCollection, getCollectionProducts, type ShopViewSlug } from "@/lib/catalog";
import { ShopView } from "../_components/shop-view";

export function generateStaticParams() {
  return collections.map((collection) => ({ category: collection.slug }));
}

export async function generateMetadata({
  params,
}: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const collection = getCollection(category);

  if (!collection) {
    return {
      title: "Collection Not Found | Atelier Store",
    };
  }

  return {
    title: `${collection.title} | Atelier Store`,
    description: collection.description,
  };
}

export const instant = false;

export default async function CategoryPage({
  params,
}: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const collection = getCollection(category);

  if (!collection) {
    notFound();
  }

  const products = await getCollectionProducts(collection.slug as ShopViewSlug);
  return <ShopView collection={collection} products={products} />;
}
