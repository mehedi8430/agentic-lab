"use client";

import { CartSummary } from "@/components/cart-summary";
import { useRouter } from "next/navigation";

export default function CartPage() {
  const router = useRouter();

  const handleClose = () => {
    router.push("/shop");
  };

  return (
    <div className="container container--2xl py-12 md:py-16">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <span className="overline tracking-widest text-xs uppercase text-gold font-semibold mb-2 block">
            Your Selection
          </span>
          <h1 className="font-heading text-3xl md:text-4xl text-black font-normal uppercase tracking-wider mb-3">
            Shopping Bag
          </h1>
          <div className="w-12 h-px bg-gold mx-auto mb-4" />
        </div>
        <CartSummary onClose={handleClose} />
      </div>
    </div>
  );
}
