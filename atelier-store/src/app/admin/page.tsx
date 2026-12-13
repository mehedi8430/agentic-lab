"use client";

import { useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const { data, isPending, isRefetching } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !isRefetching && !data?.user) {
      router.push("/sign-in");
    }
  }, [isPending, isRefetching, data?.user, router]);

  if (isPending || isRefetching) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="bg-white p-6 rounded-xl border border-neutral-200">
          <p>Loading admin...</p>
        </div>
      </div>
    );
  }

  if (!data?.user) {
    return null;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userRole = (data.user as any).role;

  if (userRole !== "admin") {
    router.push("/account");
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      <div className="bg-white p-6 rounded-xl border border-neutral-200">
        <p className="text-green-700 font-medium mb-4">Welcome, Admin!</p>
        <p><strong>Name:</strong> {data.user.name}</p>
        <p><strong>Email:</strong> {data.user.email}</p>
        <p><strong>Role:</strong> {userRole}</p>
        <div className="mt-6 p-4 bg-neutral-50 rounded-lg">
          <h2 className="font-semibold mb-2">Admin Actions</h2>
          <ul className="space-y-2 text-sm text-neutral-600">
            <li>• Manage products</li>
            <li>• View orders</li>
            <li>• Manage users</li>
            <li>• Site settings</li>
          </ul>
        </div>
      </div>
    </div>
  );
}