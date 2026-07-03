import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MetricCard as MetricCardType } from "@/types";

interface MetricCardProps {
  metric: MetricCardType;
  className?: string;
}

export function MetricCard({ metric, className }: MetricCardProps) {
  const { label, value, change, changeLabel, trend } = metric;

  return (
    <div
      className={cn(
        "rounded-xl border border-[--bg-border] bg-[--bg-surface] p-5",
        className
      )}
    >
      <p className="text-sm font-medium text-[--text-secondary]">{label}</p>
      <p className="mt-2 font-[var(--font-bebas)] text-4xl tracking-wide text-[--text-primary]">
        {value}
      </p>
      {change !== undefined && (
        <div className="mt-2 flex items-center gap-1">
          {trend === "up" && <TrendingUp className="h-4 w-4 text-green-400" />}
          {trend === "down" && <TrendingDown className="h-4 w-4 text-red-400" />}
          {trend === "neutral" && <Minus className="h-4 w-4 text-[--text-muted]" />}
          <span
            className={cn("text-xs font-medium", {
              "text-green-400": trend === "up",
              "text-red-400": trend === "down",
              "text-[--text-muted]": trend === "neutral",
            })}
          >
            {change > 0 ? "+" : ""}
            {change}% {changeLabel}
          </span>
        </div>
      )}
    </div>
  );
}
