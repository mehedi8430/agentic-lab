import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/db/db';
import { categories as categoriesTable, products as productsTable, images as imagesTable, stock as stockTable } from '@/db/schema';
import { eq, asc } from 'drizzle-orm';
import { EditProductForm } from './_components/edit-product-form';

export const instant = false;

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getCategories() {
  return db
    .select()
    .from(categoriesTable)
    .orderBy(asc(categoriesTable.sortOrder));
}

async function getProduct(id: string) {
  const productResult = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, id))
    .limit(1);

  if (productResult.length === 0) return null;
  const product = productResult[0];

  const [images, stockResult, categoryResult] = await Promise.all([
    db
      .select()
      .from(imagesTable)
      .where(eq(imagesTable.productId, id))
      .orderBy(asc(imagesTable.sortOrder)),
    db
      .select()
      .from(stockTable)
      .where(eq(stockTable.productId, id))
      .limit(1),
    db
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.id, product.categoryId))
      .limit(1),
  ]);

  const stockQuantity = stockResult[0]?.quantity || 0;
  const category = categoryResult[0] || null;
  const primaryImage = images.find(img => img.isPrimary) || images[0] || null;

  return {
    ...product,
    stockQuantity,
    category: category ? { id: category.id, slug: category.slug, label: category.label, shortLabel: category.shortLabel } : null,
    images,
    primaryImage: primaryImage ? { url: primaryImage.url, alt: primaryImage.alt } : null,
    onSale: product.originalPriceCents !== null,
  };
}

export default async function EditProductPage({ params }: PageProps) {
  const { id } = await params;
  const [categories, product] = await Promise.all([
    getCategories(),
    getProduct(id),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div>
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="heading-1 text-black mb-2">Edit Product</h1>
          <p className="text-taupe">Update product details</p>
        </div>
        <a
          href={`/product/${product.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2.5 border border-neutral-300 text-neutral-700 rounded-lg font-medium hover:bg-neutral-50 transition-colors"
        >
          View on Site
        </a>
      </header>
      <Suspense fallback={
        <div className="bg-white p-6 rounded-xl border border-neutral-200">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-neutral-200 rounded w-1/4"></div>
            <div className="h-4 bg-neutral-200 rounded w-full"></div>
            <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
          </div>
        </div>
      }>
        <EditProductForm
          categories={categories}
          initialData={product}
        />
      </Suspense>
    </div>
  );
}