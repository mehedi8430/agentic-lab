"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { CartBadge } from "@/components/cart-badge";
import { CartSummary } from "@/components/cart-summary";

const navItems = [
  { href: "/shop/women", label: "Women" },
  { href: "/shop/men", label: "Men" },
  { href: "/shop/new-arrivals", label: "New Arrivals" },
  { href: "/shop/sale", label: "Sale" },
  { href: "/about", label: "Our Story" },
];

function HeaderActions({ onCartToggle }: { onCartToggle: () => void }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push("/sign-in");
    router.refresh();
  };

  if (isPending) {
    return (
      <div className="flex items-center gap-6">
        <div className="w-8 h-8 animate-pulse rounded-full bg-neutral-200" />
        <div className="w-8 h-8 animate-pulse rounded-full bg-neutral-200" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex items-center gap-4">
        <Link
          href="/sign-in"
          className="text-sm font-medium hover:text-gold transition-colors"
        >
          Sign in
        </Link>
        <Link
          href="/sign-up"
          className="px-4 py-2 text-sm font-medium bg-neutral-600 rounded-md hover:bg-neutral-800 transition-colors"
        >
          Sign up
        </Link>
        <CartBadge onToggle={onCartToggle} />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <Link
        href="/account"
        className="link text-black hover:text-gold transition-colors"
        aria-label="Account"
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
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      </Link>

      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      {(session.user as any)?.role === "admin" && (
        <Link
          href="/admin"
          className="link text-black hover:text-gold transition-colors"
          aria-label="Admin"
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
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M8 21h8" />
            <path d="M12 17v4" />
          </svg>
        </Link>
      )}

      <CartBadge onToggle={onCartToggle} />

      <button
        onClick={handleSignOut}
        className="text-sm font-medium text-neutral-700 hover:text-gold transition-colors"
      >
        <span aria-hidden="true">Sign out</span>
      </button>
    </div>
  );
}

export function SiteHeader() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Cart drawer styles injection
  useEffect(() => {
    const styleId = "cart-drawer-styles";
    if (!document.getElementById(styleId)) {
      const styleSheet = document.createElement("style");
      styleSheet.id = styleId;
      styleSheet.textContent = `
        .cart-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(4px);
          z-index: 100;
          opacity: 0;
          visibility: hidden;
          transition: opacity 0.2s ease, visibility 0.2s ease;
        }
        .cart-overlay.active {
          opacity: 1;
          visibility: visible;
        }
        .cart-drawer {
          position: fixed;
          right: 0;
          top: 0;
          bottom: 0;
          width: 400px;
          max-width: 80vw;
          background: white;
          z-index: 101;
          transform: translateX(100%);
          transition: transform 0.3s ease;
          height: 100%;
          overflow-y: auto;
        }
        .cart-drawer.active {
          transform: translateX(0);
        }
      `;
      document.head.appendChild(styleSheet);
    }
  }, []);

  const handleCartToggle = () => setIsCartOpen(!isCartOpen);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-[var(--z-sticky)] bg-cream/95 backdrop-blur-sm border-b border-border">
        <div className="container container--2xl">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-2 font-heading text-2xl font-medium text-black hover:text-gold transition-colors"
              aria-label="Atelier Store Home"
            >
              Atelier<span className="text-gold">Store</span>
            </Link>

            {/* Desktop Navigation */}
            <nav
              className="hidden md:flex items-center gap-10"
              aria-label="Main navigation"
            >
              <ul className="nav-list">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="nav-link">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Right-side Actions */}
            <HeaderActions onCartToggle={handleCartToggle} />
          </div>
        </div>
      </header>

      {/* Cart drawer when cart is open */}
      <div
        className={`cart-overlay ${isCartOpen ? "active" : ""}`}
        onClick={() => setIsCartOpen(false)}
      />
      <div
        className={`cart-drawer ${isCartOpen ? "active" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        {isCartOpen && <CartSummary onClose={() => setIsCartOpen(false)} />}
      </div>
    </>
  );
}
