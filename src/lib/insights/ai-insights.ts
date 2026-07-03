import type { Insight, InsightContextInput } from "@/types/insights";
import { generateInsightsForContext } from "./insights-engine";

export async function generateAiInsightSummary(context: InsightContextInput): Promise<Insight[]> {
  return generateInsightsForContext(context).map((insight) => ({
    ...insight,
    id: `${insight.id}:ai-summary`,
    source: "ai_mock",
  }));
}
