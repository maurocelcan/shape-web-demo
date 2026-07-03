"use client";

import {
  AlertTriangle,
  Brain,
  Building2,
  CheckCircle2,
  CreditCard,
  Dumbbell,
  Eye,
  Lightbulb,
  MapPin,
  Target,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { INSIGHT_CATEGORY_LABEL } from "@/lib/insights/insight-copy";
import { cn } from "@/lib/utils";
import type { Insight, InsightCategory, InsightSeverity } from "@/types/insights";

const severityStyles: Record<InsightSeverity, { border: string; icon: string; metric: string }> = {
  critical: { border: "border-red-500/20", icon: "text-red-300 bg-red-500/10", metric: "text-red-200" },
  warning: { border: "border-yellow-500/15", icon: "text-yellow-300 bg-yellow-500/10", metric: "text-yellow-100" },
  opportunity: { border: "border-[#9745F5]/15", icon: "text-[#B985FF] bg-[#9745F5]/10", metric: "text-white" },
  info: { border: "border-[#44C8F5]/15", icon: "text-[#7DDCFF] bg-[#44C8F5]/10", metric: "text-white" },
  success: { border: "border-green-500/15", icon: "text-green-300 bg-green-500/10", metric: "text-green-100" },
};

const categoryIcons: Record<InsightCategory, React.ComponentType<{ className?: string }>> = {
  payments: CreditCard,
  members: Users,
  classes: Target,
  routines: Dumbbell,
  coaches: UserCheck,
  branches: MapPin,
  chains: Building2,
  membershipPlans: CreditCard,
  capacity: AlertTriangle,
  retention: Users,
  operations: Lightbulb,
  growth: TrendingUp,
  ai: Brain,
};

interface InsightCardProps {
  insight: Insight;
  compact?: boolean;
  onOpenDetail: (insight: Insight) => void;
  onAction?: (insight: Insight) => void;
  onDismiss?: (insight: Insight) => void;
}

export function InsightCard({ insight, compact, onOpenDetail, onAction, onDismiss }: InsightCardProps) {
  const Icon = categoryIcons[insight.category] ?? Lightbulb;
  const style = severityStyles[insight.severity];

  return (
    <article
      className={cn(
        "group flex min-w-0 flex-col gap-3 rounded-2xl border bg-[#161618] p-4 transition-colors hover:bg-[#1C1C1F]",
        style.border,
        compact && "p-3"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-xl", style.icon)}>
            <Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-[#555570]">
              {INSIGHT_CATEGORY_LABEL[insight.category]}
            </p>
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={() => onDismiss(insight)}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#555570] opacity-0 transition-all hover:bg-[#28282C] hover:text-white group-hover:opacity-100"
            aria-label="Descartar insight"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="min-w-0">
        <h3 className="text-[14px] font-semibold leading-snug text-white">{insight.title}</h3>
        <p className="mt-1 line-clamp-3 text-[12px] leading-relaxed text-[#8888AA]">{insight.description}</p>
      </div>

      {insight.metric && (
        <div className="flex items-baseline gap-2 rounded-xl bg-[#161618] px-3 py-2">
          <span className={cn("font-[var(--font-bebas)] text-2xl leading-none", style.metric)}>{insight.metric.value}</span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#555570]">{insight.metric.label}</span>
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        {insight.action && (
          <Button size="sm" variant={insight.severity === "critical" ? "danger" : "outline"} onClick={() => onAction?.(insight)}>
            {insight.action.label}
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={() => onOpenDetail(insight)} aria-label="Ver detalle">
          <Eye className="h-3.5 w-3.5" />
        </Button>
        {insight.reviewed && (
          <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-semibold text-green-400">
            <CheckCircle2 className="h-3 w-3" />
            Revisado
          </span>
        )}
      </div>
    </article>
  );
}
