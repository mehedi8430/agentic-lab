"use client";

import { useState, useEffect, useCallback } from "react";
import { validateStock, updateCartQuantity, CartLineItem } from "@/lib/cart";
import Image from "next/image";
import { formatPriceDollars } from "@/lib/catalog-shared";

export function CartSummary({ onClose }: { onClose: () => void }) {
  const [items, setItems] = useState<CartLineItem[]>([]);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  // Load cart from localStorage on mount
  useEffect(() => {
    const cart = JSON.parse(localStorage.getItem('atelier-store-cart') || '[]');
    setItems(cart);
  }, []);

  const handleQuantityChange = async (
    productId: string,
    size: import("@/lib/cart").Size | null | undefined,
    newQuantity: number,
  ) => {
    if (newQuantity < 0) return;

    const sizeKey = size ?? 'undefined';
    setIsUpdating(`${productId}-${sizeKey}`);

    if (newQuantity === 0) {
      removeFromCart(productId, size);
    } else {
      // Validate stock before updating
      const stockCheck = await validateStock(productId, size, newQuantity);
      if (stockCheck.valid) {
        updateCartQuantity(productId, newQuantity, size);
      } else {
        alert(stockCheck.error || "Requested quantity not available");
      }
    }

    setIsUpdating(null);
    // Reload cart from localStorage after change
    const updatedCart = JSON.parse(localStorage.getItem('atelier-store-cart') || '[]');
    setItems(updatedCart);
  };

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  function removeFromCart(productId: string, size?: import("@/lib/cart").Size | null): void {
    let cart = items;
    cart = cart.filter(
      (item) => !(item.productId === productId && item.size === size)
    );
    setItems(cart);
    localStorage.setItem('atelier-store-cart', JSON.stringify(cart));
  }

  function updateCartQuantityLocal(productId: string, quantity: number, size?: import("@/lib/cart").Size | null): void {
    let cart = items;
    const itemIndex = cart.findIndex(
      (item) => item.productId === productId && item.size === size
    );

    if (itemIndex < 0) return;

    if (quantity === 0) {
      cart.splice(itemIndex, 1);
    } else {
      cart[itemIndex].quantity = quantity;
    }

    setItems(cart);
    localStorage.setItem('atelier-store-cart', JSON.stringify(cart));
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