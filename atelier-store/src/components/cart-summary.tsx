'use client';

import { useState, useEffect } from "react";
import { validateStock, updateCartQuantity, CartLineItem, Size } from "@/lib/cart";
import { formatPriceDollars } from "@/lib/catalog-shared";
import { AlertDialog } from "@/components/ui/alert-dialog";

async function fetchEnrichedCart(): Promise<CartLineItem[]> {
  const rawCart = JSON.parse(localStorage.getItem("atelier-store-cart") || "[]");
  if (!Array.isArray(rawCart) || rawCart.length === 0) return [];

  const res = await fetch("/api/cart/details", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: rawCart }),
  });

  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error || "Failed to fetch cart details");
  }

  const data = await res.json();
  return Array.isArray(data) ? data : (data.items || []);
}

export function CartSummary() {
  const [items, setItems] = useState<CartLineItem[]>([]);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [alertOpen, setAlertOpen] = useState(false);

  useEffect(() => {
    fetchEnrichedCart()
      .then((enriched) => {
        setItems(enriched);
        // Clean up localStorage if rawCart had items that aren't valid/returned anymore
        const rawCart = JSON.parse(localStorage.getItem("atelier-store-cart") || "[]");
        if (rawCart.length > 0 && enriched.length === 0) {
          localStorage.removeItem("atelier-store-cart");
          window.dispatchEvent(new CustomEvent("cart-updated"));
        }
      })
      .catch((err) => {
        console.error("Failed to load cart details:", err);
      });
  }, []);

  const handleChangeQuantity = async (productId: string, size: Size, newQuantity: number) => {
    setIsUpdating(productId);

    try {
      if (newQuantity === 0) {
        updateCartQuantity(productId, newQuantity, size);
      } else {
        const stockCheck = await validateStock(productId, size, newQuantity);
        if (stockCheck.valid) {
          updateCartQuantity(productId, newQuantity, size);
        } else {
          setAlertOpen(true);
          return;
        }
      }

      // Sync with server-truth after change
      const enriched = await fetchEnrichedCart();
      setItems(enriched);
    } catch (err) {
      console.error("Failed to update cart:", err);
      setAlertOpen(true);
    } finally {
      setIsUpdating(null);
    }
  };

  const subtotal = items.reduce(
    (total, item) => total + (item.price ?? 0) * item.quantity,
    0
  );

  return (
    <div className="bg-white border border-sand rounded-xl p-6">
      {items.length === 0 ? (
        <p className="text-taupe">Your bag is empty</p>
      ) : (
        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={index} className="border rounded-lg p-4">
              <div className="flex items-center gap-3">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="w-16 h-16 object-cover rounded"
                  />
                ) : (
                  <div className="w-16 h-16 bg-cream-dark rounded flex items-center justify-center">
                    <svg className="w-8 h-8 text-stone" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-black truncate">{item.name}</p>
                  <p className="text-sm text-taupe">{item.size ? `Size: ${item.size}` : ''}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleChangeQuantity(item.productId, item.size!, item.quantity - 1)}
                    disabled={item.quantity <= 1 || isUpdating === item.productId}
                    className="px-2 py-1 border border-sand rounded text-sm hover:border-gold transition-colors"
                  >
                    -
                  </button>
                  <span className="mx-2 font-medium text-black">{item.quantity}</span>
                  <button
                    onClick={() => handleChangeQuantity(item.productId, item.size!, item.quantity + 1)}
                    disabled={isUpdating === item.productId}
                    className="px-2 py-1 border border-sand rounded text-sm hover:border-gold transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="text-right">
                <span className="font-medium text-black">{formatPriceDollars(item.price)}</span>
                <span className="text-xs text-taupe">× {item.quantity}</span>
              </div>
            </div>
          ))}

          {/* Alert Dialog for stock errors */}
          {alertOpen && (
            <AlertDialog
              title="Quantity Not Available"
              message={items.length > 0 ? "Requested quantity not available" : "Something went wrong updating your bag. Please try again."}
              confirmLabel="OK"
              open={alertOpen}
              onConfirm={() => setAlertOpen(false)}
            />
          )}

          <div className="border-t border-sand pt-4 flex items-center justify-between">
            <span className="text-sm text-taupe">Subtotal: </span>
            <span className="font-bold text-xl">{formatPriceDollars(subtotal)}</span>
          </div>
        </div>
      )}
    </div>
  );
}