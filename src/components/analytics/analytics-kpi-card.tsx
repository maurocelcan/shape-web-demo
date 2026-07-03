"use client";

import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AnalyticsKpi } from "@/lib/analytics/analytics-engine";

interface AnalyticsKpiCardProps {
  kpi: AnalyticsKpi;
  className?: string;
}

export function AnalyticsKpiCard({ kpi, className }: AnalyticsKpiCardProps) {
  const TrendIcon = kpi.trend === "up" ? TrendingUp : kpi.trend === "down" ? TrendingDown : Minus;
  const trendColor =
    kpi.trend === "up" ? "text-green-400" : kpi.trend === "down" ? "text-red-400" : "text-[#555570]";

  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-2xl bg-[#161618] border border-[#28282C] p-4 hover:border-[#303033] transition-colors",
        className,
      )}
    >
      <p className="text-[9px] font-semibold tracking-[0.2em] text-[#555570] uppercase">{kpi.label}</p>
      <div>
        <p
          className="mt-2 font-[var(--font-bebas)] text-3xl leading-none tabular-nums"
          style={{ color: kpi.color }}
        >
          {kpi.value}
        </p>
        <div className="mt-1.5 flex items-center gap-1">
          <TrendIcon className={cn("h-3 w-3", trendColor)} />
          {kpi.delta != null ? (
            <span className={cn("text-[10px] font-medium", trendColor)}>
              {kpi.delta > 0 ? "+" : ""}{kpi.delta}% vs mes ant.
            </span>
          ) : (
            <span className="text-[10px] text-[#555570]">período actual</span>
          )}
        </div>
      </div>
    </div>
  );
}
