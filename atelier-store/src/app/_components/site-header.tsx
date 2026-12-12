"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

const navItems = [
  { href: "/shop/women", label: "Women" },
  { href: "/shop/men", label: "Men" },
  { href: "/shop/new-arrivals", label: "New Arrivals" },
  { href: "/shop/sale", label: "Sale" },
  { href: "/about", label: "Our Story" },
];

function HeaderActions() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const handleSignOut = async () => {
    await fetch("/api/auth/sign-out", { method: "POST" });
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
      {((session.user as any).role === "admin") && (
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

      <Link
        href="/cart"
        className="relative link text-black hover:text-gold transition-colors"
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
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-gold text-black text-xs font-medium rounded-full flex items-center justify-center">
          0
        </span>
      </Link>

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
  return (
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
          <HeaderActions />
        </div>
      </div>
    </header>
  );
}
