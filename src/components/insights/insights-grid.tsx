"use client";

import { cn } from "@/lib/utils";
import type { Insight } from "@/types/insights";
import { InsightCard } from "./insight-card";

interface InsightsGridProps {
  insights: Insight[];
  layout?: "grid" | "list" | "compact";
  onOpenDetail: (insight: Insight) => void;
  onAction?: (insight: Insight) => void;
  onDismiss?: (insight: Insight) => void;
}

export function InsightsGrid({ insights, layout = "grid", onOpenDetail, onAction, onDismiss }: InsightsGridProps) {
  return (
    <div
      className={cn(
        "grid min-w-0 gap-3",
        layout === "grid" && "grid-cols-1 md:grid-cols-2 xl:grid-cols-3",
        layout === "compact" && "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
        layout === "list" && "grid-cols-1"
      )}
    >
      {insights.map((insight) => (
        <InsightCard
          key={insight.id}
          insight={insight}
          compact={layout === "compact"}
          onOpenDetail={onOpenDetail}
          onAction={onAction}
          onDismiss={onDismiss}
        />
      ))}
    </div>
  );
}
