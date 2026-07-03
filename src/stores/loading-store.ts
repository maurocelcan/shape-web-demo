import { create } from "zustand";

interface LoadingStoreState {
  hasSeenEntry: boolean;
  loadedSections: Record<string, boolean>;
  markEntryDone: () => void;
  isSectionLoaded: (key: string) => boolean;
  markSectionLoaded: (key: string) => void;
  reset: () => void;
}

export const useLoadingStore = create<LoadingStoreState>()((set, get) => ({
  hasSeenEntry: false,
  loadedSections: {},

  markEntryDone: () => set({ hasSeenEntry: true }),

  isSectionLoaded: (key) => !!get().loadedSections[key],

  markSectionLoaded: (key) =>
    set((state) => ({
      loadedSections: { ...state.loadedSections, [key]: true },
    })),

  reset: () => set({ hasSeenEntry: false, loadedSections: {} }),
}));
