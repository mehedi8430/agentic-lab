"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { formatPriceDollars } from "@/lib/catalog-shared";

interface OrderItem {
  id: string;
  productId: string;
  name: string;
  priceCents: number;
  quantity: number;
  size: string | null;
  imageUrl: string;
}

interface Order {
  id: string;
  status: string;
  paidAt: string | null;
  totalCents: number;
  shippingAddress: string | null;
  billingAddress: string | null;
  items: OrderItem[];
}

export default function CheckoutSuccessClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session_id") ?? searchParams.get("sessionId");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!sessionId) {
      // Use setTimeout to avoid synchronous state update in effect
      setTimeout(() => setLoading(false), 0);
      return;
    }

    // Fetch order details from the server using the session ID
    async function fetchOrder() {
      try {
        const res = await fetch(`/api/orders/${sessionId}`);
        if (!res.ok) throw new Error("Order not found");
        const data = await res.json();
        setOrder(data.order);
      } catch (err) {
        console.error("Failed to fetch order:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    fetchOrder();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream">
        <div className="container container--2xl py-12 md:py-16">
          <div className="max-w-3xl mx-auto text-center">
            <div className="w-12 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-taupe font-medium text-sm tracking-wider uppercase">Loading order…</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-cream">
        <div className="container container--2xl py-12 md:py-16">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-taupe font-medium text-base">
              Order not found. <Link href="/shop" className="text-gold underline">Go back to shop</Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Determine if payment is confirmed
  const isPaymentConfirmed = order.status === 'succeeded';
  const isPaymentPending = order.status === 'pending';

  return (
    <div className="min-h-screen bg-cream">
      <div className="container container--2xl py-12 md:py-16">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            {isPaymentPending ? (
              <>
                <div className="w-12 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <span className="overline tracking-widest text-xs uppercase text-gold font-semibold mb-2 block">
                  Payment Pending
                </span>
                <h1 className="font-heading text-3xl md:text-4xl text-black font-normal uppercase tracking-wider mb-3">
                  We&apos;re confirming your payment
                </h1>
                <p className="text-taupe max-w-md mx-auto">
                  Your order has been placed and we&apos;re waiting for payment confirmation. This usually takes just a moment.
                </p>
              </>
            ) : (
              <>
                <span className="overline tracking-widest text-xs uppercase text-gold font-semibold mb-2 block">
                  Order Confirmed
                </span>
                <h1 className="font-heading text-3xl md:text-4xl text-black font-normal uppercase tracking-wider mb-3">
                  Thank you for your order!
                </h1>
                <div className="w-12 h-px bg-gold mx-auto mb-4" />
              </>
            )}
          </div>

          {isPaymentConfirmed && (
            <>
              <div className="mb-8">
                <h3 className="heading-5 text-black mb-4">Order Items</h3>
                <div className="space-y-4">
                  {order.items?.map((item) => (
                    <div key={item.id} className="flex items-center gap-4 py-3 border-b border-sand">
                      {item.imageUrl && (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          width={64}
                          height={64}
                          className="w-16 h-16 object-cover rounded"
                          loading="lazy"
                        />
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-black">{item.name}</p>
                        {item.size && (
                          <p className="text-taupe text-sm">Size: {item.size}</p>
                        )}
                        <p className="text-taupe text-sm">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-heading text-lg font-medium text-black">
                        {formatPriceDollars(item.priceCents * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                  <h3 className="heading-5 text-black mb-4">Order Details</h3>
                  <p className="text-taupe mb-2"><strong>Order ID:</strong> {order.id}</p>
                  <p className="text-taupe mb-2"><strong>Status:</strong> {order.status}</p>
                  <p className="text-taupe mb-2"><strong>Paid At:</strong> {order.paidAt ? new Date(order.paidAt).toLocaleDateString() : "Pending"}</p>
                </div>

                <div>
                  <h3 className="heading-5 text-black mb-4">Payment Summary</h3>
                  <p className="text-taupe mb-2"><strong>Total:</strong> {formatPriceDollars(order.totalCents)}</p>
                  <p className="text-taupe mb-2"><strong>Currency:</strong> USD</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="heading-5 text-black mb-4">Shipping Address</h3>
                  <p className="text-taupe">{order.shippingAddress || "Not provided"}</p>
                </div>
                <div>
                  <h3 className="heading-5 text-black mb-4">Billing Address</h3>
                  <p className="text-taupe">{order.billingAddress || "Not provided"}</p>
                </div>
              </div>
            </>
          )}

          {isPaymentPending && (
            <div className="text-center py-8">
              <div className="w-12 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-taupe mb-6">
                Payment confirmation is being processed. This page will update automatically once confirmed.
              </p>
              <p className="text-stone text-sm">
                Order ID: {order.id}
              </p>
            </div>
          )}

          {order.status === 'failed' && (
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-red-600">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
              </div>
              <h2 className="heading-5 text-red-600 mb-2">Payment Failed</h2>
              <p className="text-taupe mb-4">
                We were unable to process your payment. Please try again or use a different payment method.
              </p>
              <button
                onClick={() => router.push("/checkout")}
                className="btn btn--primary btn--lg uppercase tracking-widest text-xs font-semibold py-3"
              >
                Try Again
              </button>
            </div>
          )}

          {order.status === 'cancelled' && (
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-stone-600">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
              </div>
              <h2 className="heading-5 text-stone-600 mb-2">Order Cancelled</h2>
              <p className="text-taupe mb-4">
                Your order was cancelled. No payment was processed.
              </p>
              <button
                onClick={() => router.push("/shop")}
                className="btn btn--primary btn--lg uppercase tracking-widest text-xs font-semibold py-3"
              >
                Continue Shopping
              </button>
            </div>
          )}

          <div className="mt-8 pt-8 border-t border-gold">
            <div className="text-center">
              {isPaymentConfirmed && (
                <p className="text-taupe mb-4">
                  Your order has been successfully processed. You will receive a confirmation email shortly.
                </p>
              )}
              <div className="space-y-3">
                {isPaymentConfirmed && (
                  <button
                    onClick={() => router.push("/shop")}
                    className="btn btn--primary btn--lg uppercase tracking-widest text-xs font-semibold py-3"
                  >
                    Continue Shopping
                  </button>
                )}
                <button
                  onClick={() => router.back()}
                  className="btn btn--secondary btn--lg uppercase tracking-widest text-xs font-semibold py-3"
                >
                  Back
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}