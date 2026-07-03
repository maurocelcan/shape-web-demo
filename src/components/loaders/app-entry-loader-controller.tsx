"use client";

import { useLoadingStore } from "@/stores/loading-store";
import { useAuthStore } from "@/stores/auth-store";
import { AppEntryLoader } from "./app-entry-loader";

export function AppEntryLoaderController() {
  const hasSeenEntry = useLoadingStore((s) => s.hasSeenEntry);
  const markEntryDone = useLoadingStore((s) => s.markEntryDone);
  const user = useAuthStore((s) => s.user);

  if (hasSeenEntry) return null;

  return (
    <AppEntryLoader
      role={user?.role}
      onComplete={markEntryDone}
      duration={2100}
    />
  );
}
