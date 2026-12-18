"use client";

import { useState, useEffect, useCallback } from "react";
import { validateStock, updateCartQuantity, CartLineItem, Size } from "@/lib/cart";
import Image from "next/image";
import { formatPriceDollars } from "@/lib/catalog-shared";

async function fetchEnrichedCart(): Promise<CartLineItem[]> {
  const rawCart = JSON.parse(localStorage.getItem("atelier-store-cart") || "[]");
  if (!Array.isArray(rawCart) || rawCart.length === 0) return [];

  const res = await fetch("/api/cart/details", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: rawCart }),
  });
  if (!res.ok) throw new Error("Failed to fetch cart details");
  const data = await res.json();
  return (data.items as CartLineItem[]) || [];
}

export function CartSummary({ onClose }: { onClose: () => void }) {
  const [items, setItems] = useState<CartLineItem[]>([]);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCart = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const enriched = await fetchEnrichedCart();
      setItems(enriched);
    } catch {
      setError("We couldn't load your bag just now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const enriched = await fetchEnrichedCart();
        if (!cancelled) setItems(enriched);
      } catch {
        if (!cancelled)
          setError("We couldn't load your bag just now. Please try again.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleQuantityChange = async (
    productId: string,
    size: Size | null | undefined,
    newQuantity: number,
  ) => {
    if (newQuantity < 0) return;
    const key = `${productId}-${size ?? ""}`;
    setIsUpdating(key);

    // Optimistic update
    setItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity: newQuantity }
            : item
        )
        .filter((item) => item.quantity > 0)
    );

    try {
      if (newQuantity === 0) {
        updateCartQuantity(productId, newQuantity, size);
      } else {
        const stockCheck = await validateStock(productId, size, newQuantity);
        if (stockCheck.valid) {
          updateCartQuantity(productId, newQuantity, size);
        } else {
          // Revert on failure
          const enriched = await fetchEnrichedCart();
          setItems(enriched);
          alert(stockCheck.error || "Requested quantity not available");
          setIsUpdating(null);
          return;
        }
      }
      // Sync with server-truth after change
      const enriched = await fetchEnrichedCart();
      setItems(enriched);
    } catch (err) {
      console.error("Failed to update cart:", err);
      alert("Something went wrong updating your bag. Please try again.");
      const enriched = await fetchEnrichedCart().catch(() => []);
      setItems(enriched);
    } finally {
      setIsUpdating(null);
    }
  };

  const subtotal = items.reduce(
    (sum, item) => sum + (item.price || 0) * item.quantity,
    0,
  );
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const hasCheckoutableItems = items.length > 0 && subtotal > 0;

  if (isLoading) {
    return (
      <div className="p-8 text-center h-full flex flex-col justify-center min-h-[300px]">
        <div className="w-6 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-taupe font-medium text-sm tracking-wider uppercase">Loading your bag…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center h-full flex flex-col justify-center min-h-[300px]">
        <p className="text-neutral-500 font-medium mb-6">{error}</p>
        <button onClick={loadCart} className="btn btn--primary btn--lg mx-auto">
          Try again
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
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
        <button onClick={onClose} className="btn btn--primary btn--lg mx-auto uppercase tracking-widest text-xs">
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-cream rounded-none border border-sand">
      {/* Items List */}
      <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
        {items.map((item) => {
          const lineTotal = (item.price || 0) * item.quantity;
          const isUpdatingItem = isUpdating === `${item.productId}-${item.size ?? ""}`;
          const maxQuantity = item.stockQuantity > 0 ? item.stockQuantity : undefined;

          return (
            <div
              key={`${item.productId}-${item.size ?? ""}`}
              className="flex gap-4 md:gap-6 group border-b border-sand pb-6 last:border-0 last:pb-0"
            >
              {/* Image */}
              <div className="w-24 h-32 relative bg-cream-dark border border-sand overflow-hidden shrink-0">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.alt || item.name}
                    fill
                    className="object-cover"
                    sizes="96px"
                    loading="eager"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-taupe text-xs px-2 text-center uppercase tracking-wider">
                    No image
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="flex-1 flex flex-col justify-between py-1 min-w-0">
                <div>
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="heading-3 text-base text-black uppercase tracking-wider truncate mr-2 font-medium">
                      {item.name}
                    </h3>
                    <span className="font-mono font-lg font-medium text-black shrink-0">
                      {formatPriceDollars(lineTotal)}
                    </span>
                  </div>
                  {item.size && (
                    <p className="body-xs text-taupe uppercase tracking-wider mb-1">
                      Size: <span className="text-black font-medium">{item.size}</span>
                    </p>
                  )}
                  {item.quantity > 1 && (
                    <p className="body-xs text-taupe">
                      <span className="font-mono">{formatPriceDollars(item.price)}</span> each
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center border border-sand bg-white">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(item.productId, item.size, item.quantity - 1)}
                      className="p-2 hover:bg-cream transition-colors disabled:opacity-30 text-black"
                      disabled={isUpdatingItem}
                      aria-label="Decrease quantity"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M5 12h14" />
                      </svg>
                    </button>
                    <span className="w-8 text-center body-xs font-medium text-black">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(item.productId, item.size, item.quantity + 1)}
                      className="p-2 hover:bg-cream transition-colors disabled:opacity-30 text-black"
                      disabled={isUpdatingItem || (maxQuantity !== undefined && item.quantity >= maxQuantity)}
                      aria-label="Increase quantity"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleQuantityChange(item.productId, item.size, 0)}
                    disabled={isUpdatingItem}
                    className="body-xs text-taupe hover:text-error uppercase tracking-wider underline underline-offset-4 transition-colors disabled:opacity-30"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Footer */}
      <div className="p-6 md:p-8 bg-cream-dark border-t border-sand">
        <div className="flex justify-between items-center mb-4">
          <span className="overline tracking-widest text-xs uppercase text-taupe font-semibold">Subtotal ({totalQuantity} items)</span>
          <span className="font-mono text-2xl font-normal text-black">{formatPriceDollars(subtotal)}</span>
        </div>
        <p className="body-xs text-taupe mb-6 italic text-center">
          Complimentary shipping & taxes calculated at checkout.
        </p>
        <div className="space-y-3">
          <nav>
            <form
              action="/checkout"
              method="get"
              className="relative inline-block"
            >
              <button
                type="submit"
                className="btn btn--primary btn--lg btn--full uppercase tracking-widest text-xs font-semibold py-4"
                disabled={!hasCheckoutableItems}
              >
                Proceed to Checkout
              </button>
              <input
                type="hidden"
                name="fromCart"
                value="true"
              />
            </form>
          </nav>
          <button
            type="button"
            onClick={onClose}
            className="btn btn--secondary btn--lg btn--full uppercase tracking-widest text-xs font-semibold py-4"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}
