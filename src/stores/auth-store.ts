import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUser, RoleType, Permission } from "@/types";
import { mockUsers } from "@/data/mock-users";
import { NAV_ITEMS, NAV_BOTTOM } from "@/lib/navigation";
import { can as checkPermission } from "@/lib/permissions";
import { useLoadingStore } from "./loading-store";

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  _hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  loginAs: (key: string) => void;
  logout: () => void;
  setUser: (user: AuthUser) => void;
  clearUser: () => void;
  hasRole: (role: RoleType | RoleType[]) => boolean;
  can: (permission: Permission) => boolean;
  canAccessRoute: (pathname: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: false,
      _hasHydrated: false,

      setHasHydrated: (value) => set({ _hasHydrated: value }),

      loginAs: (key) => {
        const profile = mockUsers[key];
        if (!profile) return;
        const { key: _k, initials: _i, description: _d, scopeLabel: _s, ...user } = profile;
        void _k; void _i; void _d; void _s;
        set({ user });
      },

      logout: () => {
        useLoadingStore.getState().reset();
        set({ user: null });
      },

      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),

      hasRole: (role) => {
        const { user } = get();
        if (!user) return false;
        if (Array.isArray(role)) return role.includes(user.role);
        return user.role === role;
      },

      can: (permission) => {
        const { user } = get();
        return checkPermission(user, permission);
      },

      canAccessRoute: (pathname) => {
        const { user } = get();
        if (!user) return false;
        const allItems = [...NAV_ITEMS, ...NAV_BOTTOM];
        const matched = allItems.find(
          (item) => pathname === item.href || pathname.startsWith(item.href + "/"),
        );
        if (!matched) return true;
        return matched.roles.includes(user.role);
      },
    }),
    {
      name: "shape-auth",
      partialize: (state) => ({ user: state.user }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
