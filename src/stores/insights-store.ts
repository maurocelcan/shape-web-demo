import { create } from "zustand";

interface InsightsState {
  dismissedInsightIds: string[];
  reviewedInsightIds: string[];
  dismissInsight: (id: string) => void;
  markInsightAsReviewed: (id: string) => void;
  resetInsights: () => void;
}

export const useInsightsStore = create<InsightsState>((set) => ({
  dismissedInsightIds: [],
  reviewedInsightIds: [],

  dismissInsight: (id) =>
    set((state) => ({
      dismissedInsightIds: state.dismissedInsightIds.includes(id)
        ? state.dismissedInsightIds
        : [...state.dismissedInsightIds, id],
    })),

  markInsightAsReviewed: (id) =>
    set((state) => ({
      reviewedInsightIds: state.reviewedInsightIds.includes(id)
        ? state.reviewedInsightIds
        : [...state.reviewedInsightIds, id],
    })),

  resetInsights: () => set({ dismissedInsightIds: [], reviewedInsightIds: [] }),
}));
