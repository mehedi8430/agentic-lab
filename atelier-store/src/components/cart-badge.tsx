"use client";

import { useState, useMemo } from "react";
import { getItemCount } from "@/lib/cart";
import Link from "next/link";

/**
 * Cart badge showing item count in the header.
 * Renders as a small circle with the total item count.
 * Calls onToggle when clicked to open/close the cart drawer.
 */
export function CartBadge({ onToggle }: { onToggle?: () => void }) {
  const count = useMemo(() => getItemCount(), []);

  const handleClick = () => {
    onToggle?.();
  };

  return (
    <span className="relative inline-block">
      <Link
        href="/cart"
        className="relative link text-black hover:text-gold transition-colors"
        aria-label="Shopping Cart"
        onClick={handleClick}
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
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-gold text-black text-xs font-medium rounded-full flex items-center justify-center">
          {count > 0 ? count : ""}
        </span>
      </Link>
    </span>
  );
}
