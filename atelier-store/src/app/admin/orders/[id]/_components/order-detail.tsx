'use client';

import { useState, useEffect } from "react";
import { AlertDialog } from "@/components/ui/alert-dialog";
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
  }>;
}

interface OrderStatus {
  orderId: string;
  currentStatus: string;
  onStatusChange: (newStatus: string) => void;
}

export function OrderStatusUpdater({ orderId, currentStatus, onStatusChange }: OrderStatus) {
  const [alertOpen, setAlertOpen] = useState(false);

  return (
    <div>
      <span className="text-sm font-medium text-charcoal">{currentStatus}</span>

      {/* Alert Dialog for errors */}
      {alertOpen && (
        <AlertDialog
          title="Failed to Update"
          message="Failed to update order status"
          confirmLabel="OK"
          open={alertOpen}
          onConfirm={() => setAlertOpen(false)}
        />
      )}
    </div>
  );
}

export function OrderDetail({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const router = useRouter();

  const fetchOrder = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch order');
      setOrder(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch order');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    setUpdatingStatus(true);
    setAlertOpen(false);
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update order status');
      setOrder(prev => prev ? { ...prev, status: newStatus, updatedAt: new Date().toISOString() } : null);
      onStatusChange?.(newStatus);
    } catch (err) {
      setAlertOpen(true);
    } finally {
      setUpdatingStatus(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-xl border border-sand">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-cream-dark rounded w-1/4"></div>
          <div className="h-4 bg-cream-dark rounded w-full"></div>
          <div className="h-4 bg-cream-dark rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 rounded-xl border border-sand">
        <div className="text-error" role="alert">Error: {error}</div>
        <button onClick={fetchOrder} className="mt-4 px-4 py-2 bg-gold text-neutral-950 rounded-lg font-medium hover:bg-gold-dark transition-colors">Retry</button>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  return (
    <div className="bg-white border border-sand rounded-xl overflow-hidden">
      <div className="p-6 border-b border-sand">
        <h1 className="heading-2 text-black">Order #{order.id}</h1>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium text-charcoal">Customer:</span> {order.customer?.name || 'N/A'}
          </div>
          <div>
            <span className="font-medium text-charcoal">Status:</span>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              order.status === 'paid' ? 'bg-green-100 text-green-700' :
              order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
              order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
              order.status === 'delivered' ? 'bg-purple-100 text-purple-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {order.status}
            </span>
          </div>
        </div>
      </div>

      <div className="p-6">
        <h2 className="heading-3 text-black mb-6">Order Details</h2>
        <div className="overflow-x-auto">
          <table className="w-full" role="grid">
            <thead className="bg-cream border-b border-sand">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Product</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Quantity</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Price</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand">
              {order.items.map(item => (
                <tr key={item.id} className="transition-colors hover:bg-gold/10">
                  <td className="px-4 py-4">
                    {item.product ? (
                      <div className="flex items-center gap-3">
                        {item.product.primaryImage ? (
                          <img
                            src={item.product.primaryImage.url}
                            alt={item.product.primaryImage.alt}
                            className="w-10 h-10 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-cream-dark rounded-lg flex items-center justify-center">
                            <svg className="w-5 h-5 text-stone" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                        <span className="font-medium text-black">{item.product.name || 'Unknown Product'}</span>
                      </div>
                    ) : (
                      <span className="text-taupe">Product removed</span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-center">
                    <span className="font-mono font-medium text-lg">{item.quantity}</span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <span className="font-medium text-black">{formatCurrency(item.priceCents, order.currency)}</span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <span className="font-medium text-black">{formatCurrency(item.priceCents * item.quantity, order.currency)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="p-6 border-t border-sand">
        <h2 className="heading-3 text-black mb-6">Update Status</h2>
        <p className="text-sm text-taupe mb-4">
          Current status: <span className="font-medium text-charcoal">{order.status}</span>
        </p>
        <select
          id="status"
          onChange={(e) => handleStatusChange(e.target.value)}
          className={`w-full px-4 py-2.5 border rounded-lg text-sm transition-colors ${
            updatingStatus ? "border-gold bg-gold/5 text-black" : "border-sand bg-white text-black hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1"
          }`}
          disabled={updatingStatus}
        >
          <option value="pending">Pending</option>
          <option value="paid" {order.status === 'paid' ? 'selected' : ''}>Paid</option>
          <option value="shipped" {order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
          <option value="delivered" {order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
          <option value="cancelled" {order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </div>

      {/* Alert Dialog for status update errors */}
      {alertOpen && (
        <AlertDialog
          title="Failed to Update"
          message="Failed to update order status"
          confirmLabel="OK"
          open={alertOpen}
          onConfirm={() => setAlertOpen(false)}
        />
      )}

    </div>
  );
}

function formatCurrency(cents: number, currency: string) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency.toUpperCase() }).format(cents / 100);
}