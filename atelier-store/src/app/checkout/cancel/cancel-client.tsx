"use client";

import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";

export default function CheckoutCancelClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("sessionId");

  return (
    <div className="min-h-screen bg-cream">
      <div className="container container--2xl py-12 md:py-16">
        <div className="max-w-3xl mx-auto text-center">
          <div className="text-center mb-10">
            <span className="overline tracking-widest text-xs uppercase text-gold font-semibold mb-2 block">
              Checkout Cancelled
            </span>
            <h1 className="font-heading text-3xl md:text-4xl text-black font-normal uppercase tracking-wider mb-3">
              Your Order Was Not Completed
            </h1>
            <div className="w-12 h-px bg-gold mx-auto mb-4" />
          </div>

          <p className="text-taupe text-lg mb-8">
            Your checkout session has expired or was cancelled. Your cart items have been saved
            and you can continue shopping or try checkout again.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <h3 className="heading-5 text-black mb-4">Session Info</h3>
              {sessionId && (
                <p className="text-taupe mb-2"><strong>Session ID:</strong> {sessionId}</p>
              )}
              <p className="text-taupe mb-2"><strong>Status:</strong> Cancelled</p>
            </div>

            <div>
              <h3 className="heading-5 text-black mb-4">Cart Was Saved</h3>
              <p className="text-taupe">
                Your cart items have been saved for 24 hours. You can return to checkout anytime.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => router.push("/shop")}
              className="btn btn--primary btn--lg uppercase tracking-widest text-xs font-semibold py-3 w-full"
            >
              Continue Shopping
            </button>
            <button
              onClick={() => router.back()}
              className="btn btn--secondary btn--lg uppercase tracking-widest text-xs font-semibold py-3 w-full"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}