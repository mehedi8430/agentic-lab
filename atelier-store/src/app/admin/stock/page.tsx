import { Suspense } from 'react';
import { StockTable } from './_components/stock-table';

export const instant = false;

export default async function StockPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-2 text-black">Stock Management</h1>
          <p className="text-taupe mt-1">View and update product stock levels</p>
        </div>
      </div>

      <Suspense fallback={
        <div className="bg-white p-6 rounded-xl border border-sand">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-cream-dark rounded w-1/4"></div>
            <div className="h-4 bg-cream-dark rounded w-full"></div>
            <div className="h-4 bg-cream-dark rounded w-3/4"></div>
          </div>
        </div>
      }>
        <StockTable />
      </Suspense>
    </div>
  );
}