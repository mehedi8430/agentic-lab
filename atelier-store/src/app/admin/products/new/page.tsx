import { Suspense } from 'react';
import { db } from '@/db/db';
import { categories as categoriesTable } from '@/db/schema';
import { asc } from 'drizzle-orm';
import { CreateProductForm } from './_components/create-product-form';

export const instant = false;

async function getCategories() {
  return db
    .select()
    .from(categoriesTable)
    .orderBy(asc(categoriesTable.sortOrder));
}

export default async function CreateProductPage() {
  const categories = await getCategories();

  return (
    <div>
      <header className="mb-8">
        <h1 className="heading-1 text-black mb-2">Create Product</h1>
        <p className="text-taupe">Add a new product to your catalog</p>
      </header>
      <Suspense fallback={
        <div className="bg-white p-6 rounded-xl border border-sand">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-cream-dark rounded w-1/4"></div>
            <div className="h-4 bg-cream-dark rounded w-full"></div>
            <div className="h-4 bg-cream-dark rounded w-3/4"></div>
          </div>
        </div>
      }>
        <CreateProductForm categories={categories} />
      </Suspense>
    </div>
  );
}