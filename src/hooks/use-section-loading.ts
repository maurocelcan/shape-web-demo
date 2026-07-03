"use client";

import { useState, useEffect } from "react";
import { useLoadingStore } from "@/stores/loading-store";

export function useSectionLoading(key: string, options?: { delay?: number }) {
  const hasSeenEntry = useLoadingStore((s) => s.hasSeenEntry);
  const sectionLoaded = useLoadingStore((s) => !!s.loadedSections[key]);
  const markSectionLoaded = useLoadingStore((s) => s.markSectionLoaded);
  const [pendingLoad, setPendingLoad] = useState(
    () => !useLoadingStore.getState().loadedSections[key]
  );
  const isLoading = pendingLoad && !sectionLoaded;

  useEffect(() => {
    if (!pendingLoad || sectionLoaded || !hasSeenEntry) return;

    const delay = options?.delay ?? 650;
    const timer = setTimeout(() => {
      setPendingLoad(false);
      markSectionLoaded(key);
    }, delay);

    return () => clearTimeout(timer);
  }, [hasSeenEntry, key, markSectionLoaded, options?.delay, pendingLoad, sectionLoaded]);

  return { isLoading };
}
