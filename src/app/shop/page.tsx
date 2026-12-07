import type { Metadata } from "next";
import { allCollection } from "@/lib/catalog";
import { ShopView } from "./_components/shop-view";

export const metadata: Metadata = {
  title: "Shop the Collection | Atelier Store",
  description: allCollection.description,
};

export default function ShopPage() {
  return <ShopView collection={allCollection} />;
}
