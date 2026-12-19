import { Suspense } from 'react';
import { ProductsTable } from './_components/products-table';

export const instant = false;

export default async function AdminProductsPage() {
  return (
    <div>
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="heading-1 text-black mb-2">Products</h1>
          <p className="text-taupe">Manage your product catalog</p>
        </div>
        <a
          href="/admin/products/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-gold text-neutral-950 rounded-lg font-medium shadow-sm hover:bg-gold-dark hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Product
        </a>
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
        <ProductsTable />
      </Suspense>
    </div>
  );
}