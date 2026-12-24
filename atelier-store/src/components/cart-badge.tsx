"use client";

import { useCartCount } from "@/hooks/use-cart-count"; // Keep import
import Link from "next/link";

/**
 * Cart badge showing item count in the header.
 */
export function CartBadge() {
  const count = useCartCount();

  return (
    <span className="relative inline-block">
      <Link
        href="/cart"
        className="relative inline-flex items-center justify-center p-1 text-black hover:text-gold transition-colors"
        aria-label="Shopping Cart"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
        {count > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-gold text-black text-[11px] font-bold rounded-full flex items-center justify-center border border-white shadow-xs leading-none pointer-events-none">
            {count}
          </span>
        )}
      </Link>
    </span>
  );
}
