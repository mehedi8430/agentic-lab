import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { collections, getCollection } from "@/lib/catalog";
import { ShopView } from "../_components/shop-view";

export function generateStaticParams() {
  return collections.map((collection) => ({ category: collection.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/shop/[category]">): Promise<Metadata> {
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

export default async function CategoryPage({
  params,
}: PageProps<"/shop/[category]">) {
  const { category } = await params;
  const collection = getCollection(category);

  if (!collection) {
    notFound();
  }

  return <ShopView collection={collection} />;
}
