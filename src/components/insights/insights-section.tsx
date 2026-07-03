"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Lightbulb } from "lucide-react";
import { useInsightsStore } from "@/stores/insights-store";
import { useNotificationsStore } from "@/stores/notifications-store";
import { useToastStore } from "@/stores/toast-store";
import { limitInsights } from "@/lib/insights/insight-prioritization";
import type { Insight } from "@/types/insights";
import { InsightsGrid } from "./insights-grid";
import { InsightDetailDrawer } from "./insight-detail-drawer";

type InsightsSectionProps = {
  title?: string;
  subtitle?: string;
  hideHeader?: boolean;
  insights: Insight[];
  maxItems?: number;
  layout?: "grid" | "list" | "compact";
  emptyState?: boolean;
  actionLabel?: string;
};

export function InsightsSection({
  title = "Para revisar",
  subtitle = "Acciones sugeridas según la actividad reciente.",
  hideHeader = false,
  insights,
  maxItems,
  layout = "grid",
  emptyState = false,
  actionLabel = "Ver todo",
}: InsightsSectionProps) {
  const router = useRouter();
  const show = useToastStore((s) => s.show);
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
    return maxItems ? limitInsights(hydrated, maxItems) : hydrated;
  }, [dismissedInsightIds, insights, maxItems, reviewedInsightIds]);

  const handleAction = (insight: Insight) => {
    if (insight.action?.href) {
      router.push(insight.action.href);
      return;
    }
    show("Acción preparada para una próxima iteración", "info");
  };

  if (visibleInsights.length === 0 && !emptyState) return null;

  return (
    <section className="flex min-w-0 flex-col gap-3">
      {!hideHeader && (
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-[var(--font-bebas)] text-2xl tracking-wide text-white">{title}</p>
            {subtitle && <p className="text-[12px] text-[#6B6B8A]">{subtitle}</p>}
          </div>
          {maxItems && insights.length > maxItems && visibleInsights.length > 0 && (
            <button type="button" className="text-[11px] font-semibold text-[#6B6B8A] transition-colors hover:text-white">
              {actionLabel}
            </button>
          )}
        </div>
      )}

      {visibleInsights.length > 0 ? (
        <InsightsGrid
          insights={visibleInsights}
          layout={layout}
          onOpenDetail={setSelectedInsight}
          onAction={handleAction}
          onDismiss={(insight) => {
            dismissInsight(insight.id);
            markSourceInsightAsRead(insight.id);
          }}
        />
      ) : (
        <div className="flex items-center gap-3 rounded-2xl border border-[#28282C] bg-[#161618] px-5 py-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
            <Lightbulb className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-white">Todo en orden</p>
            <p className="text-[12px] text-[#555570]">No hay recomendaciones relevantes para este contexto.</p>
          </div>
        </div>
      )}

      <InsightDetailDrawer
        insight={selectedInsight}
        open={!!selectedInsight}
        onClose={() => setSelectedInsight(null)}
        onAction={handleAction}
        onMarkReviewed={(insight) => {
          markInsightAsReviewed(insight.id);
          show("Insight marcado como revisado", "success");
        }}
      />
    </section>
  );
}
