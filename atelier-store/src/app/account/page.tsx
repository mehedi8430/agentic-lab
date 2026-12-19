"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatPriceDollars } from "@/lib/catalog-shared";

interface OrderItem {
  id: string;
  productId: string;
  name: string;
  priceCents: number;
  quantity: number;
  size: string | null;
  imageUrl: string;
}

interface Order {
  id: string;
  status: string;
  totalCents: number;
  createdAt: string;
  items: OrderItem[];
}

export default function AccountPage() {
  const { data, isPending, isRefetching } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isPending && !isRefetching && !data?.user) {
      router.push("/sign-in");
    }
  }, [isPending, isRefetching, data?.user, router]);

  useEffect(() => {
    if (data && data.user) {
      fetchOrders();
    }
  }, [data]);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`/api/orders/user`);
      if (res.ok) {
        const result = await res.json();
        setOrders(result.orders || []);
      }
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "succeeded":
        return "text-green-600 bg-green-100";
      case "pending":
        return "text-gold bg-yellow-100";
      case "failed":
        return "text-red-600 bg-red-100";
      case "cancelled":
        return "text-stone-600 bg-stone-100";
      default:
        return "text-neutral-600 bg-neutral-100";
    }
  };

  const formatStatus = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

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

      {/* Order History Section */}
      <div className="bg-white p-6 rounded-xl border border-neutral-200 mb-8">
        <h2 className="heading-2 mb-6">Order History</h2>
        {loading ? (
          <div className="text-center py-8">
            <div className="w-8 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-taupe font-medium text-sm tracking-wider uppercase">Loading orders…</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-taupe mb-4">No orders yet.</p>
            <Link href="/shop" className="btn btn--primary btn--lg uppercase tracking-widest text-xs font-semibold py-3 inline-block">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/account/orders/${order.id}`}
                className="block p-4 border border-neutral-200 rounded-lg hover:border-gold hover:bg-cream transition-colors"
              >
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                  <div className="md:col-span-2">
                    <p className="font-medium text-black">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                    <p className="text-taupe text-sm">
                      {order.items.length} item{order.items.length > 1 ? "s" : ""} ·{" "}
                      {formatPriceDollars(order.totalCents)}
                    </p>
                  </div>
                  <div className="text-center md:text-left">
                    <p className="text-taupe text-sm">Order Date</p>
                    <p className="font-medium text-black">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="text-center md:text-left">
                    <p className="text-taupe text-sm">Status</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${getStatusColor(order.status)}`}>
                      {formatStatus(order.status)}
                    </span>
                  </div>
                  <div className="text-center md:text-right">
                    <span className="text-gold text-sm font-medium">View details</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Action Section */}
      <div className="bg-white p-6 rounded-xl border border-neutral-200">
        <h2 className="heading-2 mb-4">Account Management</h2>
        <p className="text-neutral-600">
          Manage your account settings, update your password, or view your
          activity.
        </p>
      </div>
    </div>
  );
}
