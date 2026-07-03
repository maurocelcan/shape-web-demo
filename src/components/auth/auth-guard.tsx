"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const canAccessRoute = useAuthStore((s) => s.canAccessRoute);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!hasHydrated) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!canAccessRoute(pathname)) {
      router.replace("/unauthorized");
    }
  }, [hasHydrated, user, pathname, router, canAccessRoute]);

  if (!hasHydrated || !user) return null;

  return <>{children}</>;
}
