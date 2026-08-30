"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface AuthGuardProps {
  children: React.ReactNode;
  roles: string[];
  fallback?: string;
}

export default function AuthGuard({ children, roles, fallback = "/login" }: AuthGuardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(fallback);
      return;
    }
    const name = user.role?.name?.toLowerCase() ?? "";
    const allowed = roles.some((r) => r.toLowerCase() === name);
    if (!allowed) router.replace("/");
  }, [user, loading, roles, router, fallback]);

  if (loading) {
    return <p className="p-8 text-center text-gray-500">Loading…</p>;
  }

  if (!user) return null;

  const name = user.role?.name?.toLowerCase() ?? "";
  const allowed = roles.some((r) => r.toLowerCase() === name);
  if (!allowed) return null;

  return <>{children}</>;
}
