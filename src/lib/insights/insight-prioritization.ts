import type { Insight, InsightSeverity } from "@/types/insights";

const SEVERITY_WEIGHT: Record<InsightSeverity, number> = {
  critical: 500,
  warning: 400,
  opportunity: 300,
  info: 200,
  success: 100,
};

export function sortInsightsByPriority(insights: Insight[]): Insight[] {
  return [...insights].sort((a, b) => {
    const severityDelta = SEVERITY_WEIGHT[b.severity] - SEVERITY_WEIGHT[a.severity];
    if (severityDelta !== 0) return severityDelta;
    return b.priority - a.priority;
  });
}

export function limitInsights(insights: Insight[], limit: number): Insight[] {
  return sortInsightsByPriority(insights).slice(0, limit);
}
