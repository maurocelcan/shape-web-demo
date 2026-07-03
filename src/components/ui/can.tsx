"use client";

import type { Permission } from "@/types";
import { useAuthStore } from "@/stores/auth-store";

interface CanProps {
  permission: Permission;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function Can({ permission, fallback = null, children }: CanProps) {
  const canDo = useAuthStore((s) => s.can);
  if (!canDo(permission)) return <>{fallback}</>;
  return <>{children}</>;
}
