"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { type ReactNode } from "react";

interface AdminGuardProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function AdminGuard({ children, fallback = null }: AdminGuardProps) {
  const { data: session, isPending, isRefetching } = useSession();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    if (!isPending && !isRefetching) {
      const userRole = (session?.user as any)?.role || "customer";
      if (userRole === "admin") {
        setIsAuthorized(true);
      } else {
        router.push("/account");
      }
    }
  }, [isPending, isRefetching, session?.user, router]);

  if (isPending || isRefetching) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-taupe font-medium text-sm tracking-wider uppercase">Verifying admin access…</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return fallback ?? null;
  }

  return <>{children}</>;
}

export function AdminOnly({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  const userRole = (session?.user as any)?.role || "customer";

  if (userRole !== "admin") {
    return null;
  }

  return <>{children}</>;
}