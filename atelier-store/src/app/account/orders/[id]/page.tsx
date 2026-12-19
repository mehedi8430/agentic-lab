import { Suspense } from 'react';
import OrderDetailClient from './order-detail-client';

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-cream">
        <div className="container container--2xl py-12 md:py-16">
          <div className="max-w-3xl mx-auto text-center">
            <div className="w-12 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-taupe font-medium text-sm tracking-wider uppercase">Loading order…</p>
          </div>
        </div>
      </div>
    }>
      <OrderDetailClient params={params} />
    </Suspense>
  );
}