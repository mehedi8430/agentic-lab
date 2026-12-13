"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getCart,
  removeFromCart,
  updateCartQuantity,
  type CartLineItem,
  validateStock,
  saveCart,
  type CartItem,
} from "@/lib/cart";
import Image from "next/image";
import { formatPriceDollars } from "@/lib/catalog-shared";
import Link from "next/link";

export function CartSummary({ onClose }: { onClose: () => void }) {
  const [items, setItems] = useState<CartLineItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  const fetchCartDetails = useCallback(async () => {
    setIsLoading(true);
    try {
      const cart = getCart();
      if (cart.length === 0) {
        setItems([]);
        setIsLoading(false);
        return;
      }

      // We need to fetch product details for these items
      // For now, let's use a temporary fetch from a new API we'll create
      const response = await fetch("/api/cart/details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart }),
      });

      if (response.ok) {
        const data = await response.json();
        setItems(data.items);
      }
    } catch (error) {
      console.error("Failed to fetch cart details:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCartDetails();
  }, [fetchCartDetails]);

  const handleQuantityChange = async (
    productId: string,
    size: import("@/lib/cart").Size | null | undefined,
    newQuantity: number,
  ) => {
    if (newQuantity < 0) return;

    setIsUpdating(`${productId}-${size}`);

    if (newQuantity === 0) {
      removeFromCart(productId, size as any);
      await fetchCartDetails();
    } else {
      // Validate stock before updating
      const stockCheck = await validateStock(
        productId,
        size as any,
        newQuantity,
      );
      if (stockCheck.valid) {
        updateCartQuantity(productId, newQuantity, size as any);
        await fetchCartDetails();
      } else {
        alert(stockCheck.error || "Requested quantity not available");
      }
    }

    setIsUpdating(null);
  };

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-8 w-32 bg-neutral-200 rounded mb-4"></div>
          <div className="space-y-3 w-full">
            <div className="h-20 bg-neutral-100 rounded w-full"></div>
            <div className="h-20 bg-neutral-100 rounded w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="p-8 text-center h-full flex flex-col justify-center">
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className="mx-auto mb-4 text-neutral-300"
        >
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
        <p className="text-neutral-500 font-medium mb-6">
          Your shopping bag is empty
        </p>
        <button onClick={onClose} className="btn btn--primary btn--lg">
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-sand flex items-center justify-between">
        <h2 className="heading-3 uppercase tracking-widest text-sm font-bold">
          Shopping Bag
        </h2>
        <button
          onClick={onClose}
          className="text-taupe hover:text-black transition-colors"
          aria-label="Close cart"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {items.map((item) => (
          <div
            key={`${item.productId}-${item.size}`}
            className="flex gap-4 group"
          >
            {/* Image */}
            <div className="w-24 h-32 relative bg-cream-dark overflow-hidden flex-shrink-0">
              <Image
                src={item.image}
                alt={item.alt}
                fill
                className="object-cover"
                sizes="96px"
              />
            </div>

            {/* Details */}
            <div className="flex-1 flex flex-col justify-between py-1">
              <div>
                <div className="flex justify-between items-start mb-1">
                  <h3 className="body-sm font-medium text-black uppercase tracking-wider truncate mr-2">
                    {item.name}
                  </h3>
                  <span className="body-sm font-medium">
                    {formatPriceDollars(item.price * item.quantity)}
                  </span>
                </div>
                {item.size && (
                  <p className="body-xs text-taupe uppercase mb-2">
                    Size: {item.size}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center border border-sand">
                  <button
                    type="button"
                    onClick={() =>
                      handleQuantityChange(
                        item.productId,
                        item.size,
                        item.quantity - 1,
                      )
                    }
                    className="p-2 hover:bg-cream transition-colors disabled:opacity-30"
                    disabled={isUpdating === `${item.productId}-${item.size}`}
                    aria-label="Decrease quantity"
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M5 12h14" />
                    </svg>
                  </button>
                  <span className="w-8 text-center body-xs font-medium">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleQuantityChange(
                        item.productId,
                        item.size,
                        item.quantity + 1,
                      )
                    }
                    className="p-2 hover:bg-cream transition-colors disabled:opacity-30"
                    disabled={isUpdating === `${item.productId}-${item.size}`}
                    aria-label="Increase quantity"
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleQuantityChange(item.productId, item.size, 0)
                  }
                  className="body-xs text-taupe hover:text-error underline underline-offset-4 transition-colors"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-6 bg-cream border-t border-sand">
        <div className="flex justify-between items-center mb-6">
          <span className="overline">Subtotal</span>
          <span className="heading-3">{formatPriceDollars(subtotal)}</span>
        </div>
        <p className="body-xs text-taupe mb-6 italic text-center">
          Shipping and taxes calculated at checkout.
        </p>
        <div className="space-y-3">
          <button
            type="button"
            className="btn btn--primary btn--lg btn--full"
            onClick={() => {
              alert("Checkout functionality coming soon!");
            }}
          >
            Checkout
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn btn--secondary btn--lg btn--full"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}
