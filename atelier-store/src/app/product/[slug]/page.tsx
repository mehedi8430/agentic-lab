import { notFound } from "next/navigation";
import { getProductBySlug, getAllProductSlugs } from "@/lib/catalog";
import { Metadata } from "next";
import { ProductDetailView } from "./product-detail-view";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const product = await getProductBySlug(resolvedParams.slug);
  if (!product) return { title: "Product Not Found | Atelier Store" };

  return {
    title: `${product.name} | Atelier Store`,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.images.map(img => img.url),
      type: "website",
    },
  };
}

export const instant = false;

export default async function ProductPage({ params }: Props) {
  const resolvedParams = await params;
  const product = await getProductBySlug(resolvedParams.slug);
  if (!product) notFound();

  return <ProductDetailView product={product} />;
}