'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

interface Order {
  id: string;
  customer: { id: string; name: string | null; email: string } | null;
  status: string;
  paymentIntentId: string | null;
  stripeCustomerId: string | null;
  stripeSessionId: string | null;
  totalCents: number;
  currency: string;
  shippingAddress: any;
  billingAddress: any;
  metadata: any;
  paidAt: string | null;
  failureMessage: string | null;
  createdAt: string;
  updatedAt: string;
  items: Array<{
    id: string;
    productId: string;
    product: { id: string; slug: string; name: string } | null;
    priceCents: number;
    quantity: number;
    size: string | null;
    name: string;
    imageUrl: string | null;
  }>;
}

interface OrderDetailProps {
  orderId: string;
}

export function OrderDetail({ orderId }: OrderDetailProps) {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState<'shipping' | 'billing' | null>(null);

  const fetchOrder = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`);
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 404) {
          router.push('/admin/orders');
          return;
        }
        throw new Error(data.error || 'Failed to fetch order');
      }
      setOrder(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch order');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const handleStatusChange = async (newStatus: string) => {
    if (!order || newStatus === order.status) return;

    const confirmMessage = `Change order status from "${order.status}" to "${newStatus}"?`;
    if (!confirm(confirmMessage)) return;

    setUpdatingStatus(true);
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update order status');
      setOrder(prev => prev ? { ...prev, status: newStatus, updatedAt: new Date().toISOString() } : null);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update order status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const formatCurrency = (cents: number, currency: string) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency.toUpperCase() }).format(cents / 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-amber-100 text-amber-700',
      succeeded: 'bg-green-100 text-green-700',
      failed: 'bg-red-100 text-red-700',
      cancelled: 'bg-neutral-100 text-neutral-700',
    };
    return styles[status] || 'bg-neutral-100 text-neutral-700';
  };

  const getValidTransitions = (currentStatus: string): string[] => {
    const transitions: Record<string, string[]> = {
      pending: ['succeeded', 'failed', 'cancelled'],
      failed: ['cancelled'],
    };
    return transitions[currentStatus] || [];
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-xl border border-neutral-200">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-neutral-200 rounded w-1/4"></div>
          <div className="h-4 bg-neutral-200 rounded w-full"></div>
          <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 rounded-xl border border-neutral-200">
        <div className="text-red-500" role="alert">Error: {error}</div>
        <button onClick={fetchOrder} className="mt-4 px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors">Retry</button>
      </div>
    );
  }

  if (!order) return null;

  const validTransitions = getValidTransitions(order.status);

  return (
    <div className="space-y-6">
      {/* Order Header */}
      <div className="bg-white p-6 rounded-xl border border-neutral-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="heading-4 text-black">Order {order.id.slice(0, 8)}...</h2>
            <p className="text-taupe mt-1">Placed {formatDate(order.createdAt)}</p>
          </div>
          <div className="flex items-center gap-4">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(order.status)}`}>
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </span>
            {validTransitions.length > 0 && (
              <select
                value={order.status}
                onChange={e => handleStatusChange(e.target.value)}
                disabled={updatingStatus}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:border-gold focus:ring-gold focus:outline-none focus:ring-1"
              >
                <option value={order.status} disabled>Change to...</option>
                {validTransitions.map(status => (
                  <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
                ))}
              </select>
            )}
            <Link href="/admin/orders" className="px-4 py-2 border border-neutral-300 text-sm font-medium text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors">Back to Orders</Link>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Items & Totals */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
            <div className="p-4 border-b border-neutral-200">
              <h3 className="heading-5 text-black">Order Items ({order.items.length})</h3>
            </div>
            <div className="divide-y divide-neutral-200">
              {order.items.map(item => (
                <div key={item.id} className="p-4 flex gap-4">
                  <div className="w-20 h-20 flex-shrink-0 rounded-lg bg-neutral-100 overflow-hidden relative">
                    {item.imageUrl ? (
                      <Image src={item.imageUrl} alt={item.name} fill className="object-cover" sizes="80px" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-taupe">No Image</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/shop/${item.product?.slug || ''}`} className="font-medium text-black hover:text-gold transition-colors truncate block">
                      {item.name}
                    </Link>
                    <div className="text-sm text-taupe mt-1">
                      {item.size && <span className="mr-3">Size: {item.size}</span>}
                      <span className="font-mono">{formatCurrency(item.priceCents, order.currency)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-right">
                    <span className="font-mono text-neutral-600">Qty: {item.quantity}</span>
                    <span className="font-medium text-black">{formatCurrency(item.priceCents * item.quantity, order.currency)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Totals */}
          <div className="bg-white rounded-xl border border-neutral-200 p-6">
            <h3 className="heading-5 text-black mb-4">Order Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-taupe">Subtotal</span>
                <span className="font-medium">{formatCurrency(order.totalCents, order.currency)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-taupe">Shipping</span>
                <span className="font-medium">Included</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-taupe">Tax</span>
                <span className="font-medium">Included</span>
              </div>
              <div className="border-t border-neutral-200 pt-2 flex justify-between">
                <span className="font-medium text-black">Total</span>
                <span className="font-medium text-black text-lg">{formatCurrency(order.totalCents, order.currency)}</span>
              </div>
            </div>
          </div>

          {/* Payment Info */}
          {(order.paymentIntentId || order.stripeCustomerId || order.stripeSessionId) && (
            <div className="bg-white rounded-xl border border-neutral-200 p-6">
              <h3 className="heading-5 text-black mb-4">Payment Information</h3>
              <dl className="space-y-2 text-sm">
                {order.paymentIntentId && (
                  <div className="flex justify-between">
                    <dt className="text-taupe">Payment Intent ID</dt>
                    <dd className="font-mono text-black">{order.paymentIntentId}</dd>
                  </div>
                )}
                {order.stripeCustomerId && (
                  <div className="flex justify-between">
                    <dt className="text-taupe">Stripe Customer ID</dt>
                    <dd className="font-mono text-black">{order.stripeCustomerId}</dd>
                  </div>
                )}
                {order.stripeSessionId && (
                  <div className="flex justify-between">
                    <dt className="text-taupe">Stripe Session ID</dt>
                    <dd className="font-mono text-black">{order.stripeSessionId}</dd>
                  </div>
                )}
                {order.paidAt && (
                  <div className="flex justify-between">
                    <dt className="text-taupe">Paid At</dt>
                    <dd className="font-medium text-black">{formatDate(order.paidAt)}</dd>
                  </div>
                )}
                {order.failureMessage && (
                  <div className="flex justify-between text-red-500">
                    <dt className="text-taupe">Failure Message</dt>
                    <dd className="font-medium">{order.failureMessage}</dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </div>

        {/* Right Column - Customer & Addresses */}
        <div className="space-y-6">
          {/* Customer Info */}
          <div className="bg-white rounded-xl border border-neutral-200 p-6">
            <h3 className="heading-5 text-black mb-4">Customer</h3>
            <dl className="space-y-3 text-sm">
              {order.customer ? (
                <>
                  <div>
                    <dt className="text-taupe">Name</dt>
                    <dd className="font-medium text-black">{order.customer.name || 'Not provided'}</dd>
                  </div>
                  <div>
                    <dt className="text-taupe">Email</dt>
                    <dd className="font-medium text-black">{order.customer.email}</dd>
                  </div>
                  <div>
                    <dt className="text-taupe">Customer ID</dt>
                    <dd className="font-mono text-sm text-taupe">{order.customer.id.slice(0, 8)}...</dd>
                  </div>
                </>
              ) : (
                <div className="text-taupe">Guest checkout</div>
              )}
            </dl>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-xl border border-neutral-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="heading-5 text-black">Shipping Address</h3>
              <button
                onClick={() => setShowAddressModal('shipping')}
                className="px-3 py-1.5 text-sm font-medium text-gold hover:text-gold/80 hover:bg-gold/10 rounded-lg transition-colors"
              >
                View
              </button>
            </div>
            {order.shippingAddress ? (
              <address className="not-italic text-sm text-neutral-600 leading-relaxed">
                {order.shippingAddress.name}<br />
                {order.shippingAddress.line1}<br />
                {order.shippingAddress.line2 && <>{order.shippingAddress.line2}<br /></>}
                {order.shippingAddress.city}, {order.shippingAddress.postalCode}<br />
                {order.shippingAddress.country}
              </address>
            ) : (
              <p className="text-taupe">Not provided</p>
            )}
          </div>

          {/* Billing Address */}
          <div className="bg-white rounded-xl border border-neutral-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="heading-5 text-black">Billing Address</h3>
              <button
                onClick={() => setShowAddressModal('billing')}
                className="px-3 py-1.5 text-sm font-medium text-gold hover:text-gold/80 hover:bg-gold/10 rounded-lg transition-colors"
              >
                View
              </button>
            </div>
            {order.billingAddress ? (
              <address className="not-italic text-sm text-neutral-600 leading-relaxed">
                {order.billingAddress.name}<br />
                {order.billingAddress.line1}<br />
                {order.billingAddress.line2 && <>{order.billingAddress.line2}<br /></>}
                {order.billingAddress.city}, {order.billingAddress.postalCode}<br />
                {order.billingAddress.country}
              </address>
            ) : (
              <p className="text-taupe">Not provided</p>
            )}
          </div>

          {/* Metadata */}
          {order.metadata && Object.keys(order.metadata).length > 0 && (
            <div className="bg-white rounded-xl border border-neutral-200 p-6">
              <h3 className="heading-5 text-black mb-4">Additional Information</h3>
              <dl className="space-y-2 text-sm">
                {Object.entries(order.metadata).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <dt className="text-taupe capitalize">{key.replace(/_/g, ' ')}</dt>
                    <dd className="font-medium text-black">{String(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Timeline */}
          <div className="bg-white rounded-xl border border-neutral-200 p-6">
            <h3 className="heading-5 text-black mb-4">Timeline</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-neutral-900 mt-2 flex-shrink-0"></div>
                <div>
                  <p className="font-medium text-black">Order Created</p>
                  <p className="text-sm text-taupe">{formatDate(order.createdAt)}</p>
                </div>
              </div>
              {order.paidAt && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="font-medium text-black">Payment Received</p>
                    <p className="text-sm text-taupe">{formatDate(order.paidAt)}</p>
                  </div>
                </div>
              )}
              {order.status === 'failed' && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-red-500 mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="font-medium text-black">Payment Failed</p>
                    <p className="text-sm text-taupe">{formatDate(order.updatedAt)}</p>
                  </div>
                </div>
              )}
              {order.status === 'cancelled' && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-neutral-500 mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="font-medium text-black">Order Cancelled</p>
                    <p className="text-sm text-taupe">{formatDate(order.updatedAt)}</p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-gold mt-2 flex-shrink-0"></div>
                <div>
                  <p className="font-medium text-black">Last Updated</p>
                  <p className="text-sm text-taupe">{formatDate(order.updatedAt)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Address Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowAddressModal(null)}>
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-200 flex items-center justify-between">
              <h2 className="heading-4 text-black capitalize">{showAddressModal} Address</h2>
              <button onClick={() => setShowAddressModal(null)} className="text-taupe hover:text-black transition-colors" aria-label="Close">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-6">
              <address className="not-italic text-sm text-neutral-600 leading-relaxed">
                {showAddressModal === 'shipping' && order.shippingAddress && (
                  <>
                    {order.shippingAddress.name}<br />
                    {order.shippingAddress.line1}<br />
                    {order.shippingAddress.line2 && <>{order.shippingAddress.line2}<br /></>}
                    {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}<br />
                    {order.shippingAddress.country}
                  </>
                )}
                {showAddressModal === 'billing' && order.billingAddress && (
                  <>
                    {order.billingAddress.name}<br />
                    {order.billingAddress.line1}<br />
                    {order.billingAddress.line2 && <>{order.billingAddress.line2}<br /></>}
                    {order.billingAddress.city}, {order.billingAddress.state} {order.billingAddress.postalCode}<br />
                    {order.billingAddress.country}
                  </>
                )}
              </address>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}