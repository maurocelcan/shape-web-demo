"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Lightbulb, X } from "lucide-react";
import { useInsightsStore } from "@/stores/insights-store";
import { useNotificationsStore } from "@/stores/notifications-store";
import { limitInsights } from "@/lib/insights/insight-prioritization";
import { cn } from "@/lib/utils";
import type { Insight, InsightSeverity } from "@/types/insights";
import { InsightDetailDrawer } from "./insight-detail-drawer";

const severityStyles: Record<InsightSeverity, { icon: string; border: string; label: string }> = {
  critical: { icon: "text-red-300 bg-red-500/10", border: "border-red-500/20", label: "Atención" },
  warning: { icon: "text-yellow-300 bg-yellow-500/10", border: "border-yellow-500/15", label: "Atención" },
  opportunity: { icon: "text-[#B985FF] bg-[#9745F5]/10", border: "border-[#9745F5]/15", label: "Sugerencia" },
  info: { icon: "text-[#7DDCFF] bg-[#44C8F5]/10", border: "border-[#44C8F5]/15", label: "Aviso" },
  success: { icon: "text-green-300 bg-green-500/10", border: "border-green-500/15", label: "Buen desempeño" },
};

interface InlineInsightsProps {
  insights: Insight[];
  maxItems?: number;
}

export function InlineInsights({ insights, maxItems = 3 }: InlineInsightsProps) {
  const router = useRouter();
  const dismissedInsightIds = useInsightsStore((s) => s.dismissedInsightIds);
  const reviewedInsightIds = useInsightsStore((s) => s.reviewedInsightIds);
  const dismissInsight = useInsightsStore((s) => s.dismissInsight);
  const markInsightAsReviewed = useInsightsStore((s) => s.markInsightAsReviewed);
  const markSourceInsightAsRead = useNotificationsStore((s) => s.markSourceInsightAsRead);
  const [selectedInsight, setSelectedInsight] = useState<Insight | null>(null);

  const visibleInsights = useMemo(() => {
    const hydrated = insights
      .filter((insight) => !dismissedInsightIds.includes(insight.id))
      .map((insight) => ({ ...insight, reviewed: reviewedInsightIds.includes(insight.id) }));
    return limitInsights(hydrated, maxItems);
  }, [dismissedInsightIds, insights, maxItems, reviewedInsightIds]);

  if (visibleInsights.length === 0) return null;

  const handleAction = (insight: Insight) => {
    if (insight.action?.href) router.push(insight.action.href);
  };

  return (
    <>
      <div className="flex flex-col gap-2">
        {visibleInsights.map((insight) => {
          const style = severityStyles[insight.severity];
          const Icon = insight.severity === "success" ? CheckCircle2 : insight.severity === "opportunity" ? Lightbulb : AlertTriangle;
          return (
            <div
              key={insight.id}
              className={cn("flex min-w-0 items-center gap-3 rounded-xl border bg-[#161618] px-3 py-2.5", style.border)}
            >
              <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-lg", style.icon)}>
                <Icon className="h-3.5 w-3.5" />
              </span>
              <button type="button" onClick={() => setSelectedInsight(insight)} className="min-w-0 flex-1 text-left">
                <p className="text-[12px] font-semibold text-white">
                  <span className="mr-1 text-[#8888AA]">{style.label}</span>
                  {insight.title}
                </p>
                <p className="truncate text-[11px] text-[#6B6B8A]">{insight.description}</p>
              </button>
              {insight.action && (
                <button
                  type="button"
                  onClick={() => handleAction(insight)}
                  className="shrink-0 text-[11px] font-semibold text-[#44C8F5] transition-colors hover:text-white"
                >
                  {insight.action.label}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  dismissInsight(insight.id);
                  markSourceInsightAsRead(insight.id);
                }}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#555570] transition-colors hover:bg-[#28282C] hover:text-white"
                aria-label="Ocultar sugerencia"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          );
        })}
      </div>

      <InsightDetailDrawer
        insight={selectedInsight}
        open={!!selectedInsight}
        onClose={() => setSelectedInsight(null)}
        onAction={handleAction}
        onMarkReviewed={(insight) => markInsightAsReviewed(insight.id)}
      />
    </>
  );
}
