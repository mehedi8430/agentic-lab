"use client";

import { useState, useEffect } from "react";
import { getItemCount } from "@/lib/cart";

/**
 * Hook to synchronize cart count across the application.
 */
export function useCartCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const syncCount = () => {
      setCount(getItemCount());
    };

    syncCount();
    window.addEventListener("cart-updated", syncCount);
    window.addEventListener("storage", syncCount);

    return () => {
      window.removeEventListener("cart-updated", syncCount);
      window.removeEventListener("storage", syncCount);
    };
  }, []);

  return count;
}
