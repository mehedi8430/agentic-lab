import { Suspense } from 'react';
import { OrderDetail } from './_components/order-detail';
import { notFound } from 'next/navigation';

export const instant = false;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailPage({ params }: PageProps) {
  const { id } = await params;

  // We'll fetch order in the client component to get the Suspense boundary
  // The client component will handle not found
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-2 text-black">Order Details</h1>
          <p className="text-taupe mt-1">Order <span className="font-mono">{id.slice(0, 8)}...</span></p>
        </div>
      </div>

      <Suspense fallback={
        <div className="bg-white p-6 rounded-xl border border-neutral-200">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-neutral-200 rounded w-1/4"></div>
            <div className="h-4 bg-neutral-200 rounded w-full"></div>
            <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
          </div>
        </div>
      }>
        <OrderDetail orderId={id} />
      </Suspense>
    </div>
  );
}