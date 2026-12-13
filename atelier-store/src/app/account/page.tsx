"use client";

import { useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AccountPage() {
  const { data, isPending, isRefetching } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !isRefetching && !data?.user) {
      router.push("/sign-in");
    }
  }, [isPending, isRefetching, data?.user, router]);

  if (isPending || isRefetching) {
    return (
      <div className="container container--2xl mx-auto px-6 py-12">
        <div className="bg-white p-6 rounded-xl border border-neutral-200">
          <p>Loading account...</p>
        </div>
      </div>
    );
  }

  if (!data?.user) {
    return null;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const role = (data.user as any).role || "customer";

  return (
    <div className="container container--2xl mx-auto px-6 py-12">
      <h1 className="heading-1 mb-8 text-center">Account Dashboard</h1>

      {/* Account Info Section */}
      <div className="bg-white p-6 rounded-xl border border-neutral-200 mb-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm text-neutral-600 mb-2">Full Name</p>
            <p className="font-medium">{data.user.name}</p>
          </div>
          <div>
            <p className="text-sm text-neutral-600 mb-2">Email</p>
            <p className="font-medium">{data.user.email}</p>
          </div>
          <div>
            <p className="text-sm text-neutral-600 mb-2">Role</p>
            <span
              className={`text-sm font-medium ${role === "admin" ? "text-gold" : "text-neutral-600"}`}
            >
              {role}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Section */}
      <nav className="mb-8">
        <ul className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-4">
          <li>
            <Link
              href="/account"
              className={`link ${role === "admin" ? "text-gold" : "text-neutral-700 hover:text-gold transition-colors"}`}
              aria-label="Account dashboard"
            >
              Dashboard
            </Link>
          </li>
          <li>
            <Link
              href="/orders"
              className="link text-neutral-700 hover:text-gold transition-colors"
              aria-label="Orders"
            >
              Orders
            </Link>
          </li>
          <li>
            <Link
              href="/addresses"
              className="link text-neutral-700 hover:text-gold transition-colors"
              aria-label="Addresses"
            >
              Addresses
            </Link>
          </li>
          {role === "admin" && (
            <li>
              <Link
                href="/admin"
                className="link text-gold hover:text-gold transition-colors"
                aria-label="Admin dashboard"
              >
                Admin
              </Link>
            </li>
          )}
        </ul>
      </nav>

      {/* Action Section */}
      <div className="bg-white p-6 rounded-xl border border-neutral-200">
        <h2 className="heading-2 mb-4">Account Management</h2>
        <p className="text-neutral-600">
          Manage your account settings, update your password, or view your
          activity.
        </p>
        {/* TODO: Add order history, address management, and other features in future iterations */}
      </div>
    </div>
  );
}
