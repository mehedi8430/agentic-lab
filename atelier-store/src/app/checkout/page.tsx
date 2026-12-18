"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { formatPriceDollars } from "@/lib/catalog-shared";
import { useSession } from "@/lib/auth-client";

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size?: string;
  image?: string;
}

interface CartData {
  subtotal: number;
  totalQuantity: number;
}

export default function CheckoutPage() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartData, setCartData] = useState<CartData>({ subtotal: 0, totalQuantity: 0 });
  const router = useRouter();

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const response = await fetch("/api/cart/details", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: JSON.parse(localStorage.getItem("atelier-store-cart") || "[]") }),
        });
        if (!response.ok) return;
        const data = await response.json();
        setItems(data.items || []);
        setCartData({
          subtotal: data.subtotal || 0,
          totalQuantity: data.totalQuantity || 0,
        });
      } catch (err) {
        console.error("Failed to load cart:", err);
      }
    };
    fetchCart();
  }, []);

  const handleCheckout = async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (!items || items.length === 0) {
        throw new Error("Your cart is empty");
      }

      const response = await fetch("/api/checkout/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartItems: items, userId }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || err.message || "Failed to create checkout session");
      }

      const data = await response.json();
      setIsLoading(false);

      if (data.url) {
        router.push(data.url);
      } else {
        throw new Error("No checkout URL received");
      }
    } catch (err) {
      setIsLoading(false);
      setError(err instanceof Error ? err.message : "Failed to start checkout");
    }
  };

  return (
    <div className="min-h-screen bg-cream">
      <div className="container container--2xl py-12 md:py-16">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <span className="overline tracking-widest text-xs uppercase text-gold font-semibold mb-2 block">
              Shopping Bag
            </span>
            <h1 className="font-heading text-3xl md:text-4xl text-black font-normal uppercase tracking-wider mb-3">
              Checkout
            </h1>
            <div className="w-12 h-px bg-gold mx-auto mb-4" />
          </div>

          {error && (
            <div className="mb-8 p-6 bg-red-100 border-l-4 border-red-500 rounded-md text-red-700">
              <p className="font-medium">{error}</p>
            </div>
          )}

          {isLoading ? (
            <div className="p-8 text-center h-full flex flex-col justify-center min-h-[300px]">
              <div className="w-6 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-taupe font-medium text-sm tracking-wider uppercase">Creating checkout session…</p>
            </div>
          ) : items.length === 0 ? (
            <div className="p-8 text-center h-full flex flex-col justify-center min-h-[350px]">
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                className="mx-auto mb-4 text-stone"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <p className="text-taupe font-medium text-base mb-6 tracking-wide">
                Your shopping bag is empty
              </p>
              <button
                onClick={() => router.push("/shop")}
                className="btn btn--primary btn--lg mx-auto uppercase tracking-widest text-xs"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h2 className="heading-5 text-black mb-4">Cart Items</h2>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {items.map((item) => (
                      <div key={item.productId} className="flex items-center justify-between py-2 border-b border-sand">
                        <span className="text-taupe text-sm">
                          {item.name || `Product ${item.productId}`}
                        </span>
                        <span className="font-mono text-lg font-medium text-black">
                          {formatPriceDollars(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="heading-5 text-black mb-4">Summary</h2>
                  <div className="p-4 bg-white rounded-lg border border-sand">
                    <div className="flex justify-between mb-2">
                      <span className="overline tracking-widest text-xs uppercase text-taupe font-semibold">Subtotal</span>
                      <span className="font-mono text-2xl font-normal text-black">{formatPriceDollars(cartData.subtotal || 0)}</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-taupe text-xs uppercase tracking-wider">Items</span>
                      <span className="font-mono font-medium text-black">{cartData.totalQuantity || 0}</span> items
                    </div>
                    <div className="flex justify-between border-t border-sand pt-4 mb-2">
                      <span className="text-taupe text-xs uppercase tracking-wider">Shipping</span>
                      <span className="font-medium text-black">Free</span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span>Total</span>
                      <span className="font-mono font-bold">{formatPriceDollars(cartData.subtotal || 0)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-sand">
                <button
                  onClick={handleCheckout}
                  disabled={items.length === 0}
                  className="btn btn--primary btn--full uppercase tracking-widest text-xs font-semibold py-5"
                >
                  {isLoading ? "Redirecting to Stripe…" : "Proceed to Checkout"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}