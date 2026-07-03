import { create } from "zustand";

interface UIState {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (value: boolean) => void;

  sidebarMobileOpen: boolean;
  toggleMobileSidebar: () => void;
  setSidebarMobileOpen: (value: boolean) => void;

  notificationsCount: number;
  setNotificationsCount: (count: number) => void;

  globalSearch: string;
  setGlobalSearch: (query: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setSidebarCollapsed: (value) => set({ sidebarCollapsed: value }),

  sidebarMobileOpen: false,
  toggleMobileSidebar: () => set((s) => ({ sidebarMobileOpen: !s.sidebarMobileOpen })),
  setSidebarMobileOpen: (value) => set({ sidebarMobileOpen: value }),

  notificationsCount: 3,
  setNotificationsCount: (count) => set({ notificationsCount: count }),

  globalSearch: "",
  setGlobalSearch: (query) => set({ globalSearch: query }),
}));
