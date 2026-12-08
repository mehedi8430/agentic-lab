import { notFound } from "next/navigation";
import { getProductBySlug, products } from "@/lib/catalog";
import { Metadata } from "next";
import { ProductDetailView } from "./product-detail-view";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const product = getProductBySlug(resolvedParams.slug);
  if (!product) return { title: "Product Not Found | Atelier Store" };

  return {
    title: `${product.name} | Atelier Store`,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: [product.image],
      type: "website",
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const resolvedParams = await params;
  const product = getProductBySlug(resolvedParams.slug);
  if (!product) notFound();

  return <ProductDetailView product={product} />;
}