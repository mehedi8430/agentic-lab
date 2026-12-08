import type { Metadata } from "next";
import { allCollection, getCollectionProducts } from "@/lib/catalog";
import { ShopView } from "./_components/shop-view";

export const metadata: Metadata = {
  title: "Shop the Collection | Atelier Store",
  description: allCollection.description,
};

export const instant = false;

export default async function ShopPage() {
  const products = await getCollectionProducts("all");
  return <ShopView collection={allCollection} products={products} />;
}
