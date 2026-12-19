"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from 'next/navigation';

export function AdminSidebar() {
  const activeSegment = useSelectedLayoutSegment();

  const navItems = [
    { href: "/admin/products", label: "Products", segment: "products" },
    { href: "/admin/categories", label: "Categories", segment: "categories" },
    { href: "/admin/stock", label: "Stock Levels", segment: "stock" },
    { href: "/admin/orders", label: "Orders", segment: "orders" },
  ];

  const isActive = (segment: string) => {
    return activeSegment === segment ? "text-gold" : "text-black";
  };

  const hoverClass = "hover:bg-neutral-100 hover:text-gold transition-colors";

  return (
    <div className="fixed top-0 left-0 w-64 h-full bg-white border-r border-neutral-200 pt-20 z-10 bg-opacity-95 backdrop-blur-md hidden lg:block">
      <nav className="px-4 pb-8">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`block px-4 py-3 rounded-lg ${hoverClass} ${isActive(item.segment)}`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}