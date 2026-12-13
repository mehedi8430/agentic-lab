"use client";

import { useEffect, useState } from "react";
import { CartSummary } from "@/components/cart-summary";

export default function CartPage() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <div className="container container--2xl section">
      <h1 className="heading-1 uppercase tracking-widest text-sm font-bold mb-12">
        Shopping Bag
      </h1>
      {isMounted && <CartSummary onClose={() => {}} />}
    </div>
  );
}