import { Suspense } from 'react';
import { CategoriesTable } from './_components/categories-table';

export const instant = false;

export default async function AdminCategoriesPage() {
  return (
    <div>
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="heading-1 text-black mb-2">Categories</h1>
          <p className="text-taupe">Manage product categories</p>
        </div>
        <button
          id="create-category-btn"
          className="px-4 py-2.5 bg-neutral-900 text-white rounded-lg font-medium hover:bg-neutral-800 transition-colors"
        >
          Add Category
        </button>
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
        <CategoriesTable />
      </Suspense>
    </div>
  );
}