import { create } from "zustand";

export type AppNotificationType = "insight" | "system" | "payment" | "class" | "routine" | "member";
export type AppNotificationSeverity = "critical" | "warning" | "info" | "success" | "opportunity";

export type AppNotification = {
  id: string;
  title: string;
  description?: string;
  type: AppNotificationType;
  severity?: AppNotificationSeverity;
  sourceInsightId?: string;
  href?: string;
  actionLabel?: string;
  read: boolean;
  createdAt: string;
};

interface NotificationsState {
  readNotificationIds: string[];
  markAsRead: (id: string) => void;
  markSourceInsightAsRead: (sourceInsightId: string) => void;
  markAllAsRead: (ids: string[]) => void;
  resetNotifications: () => void;
}

export const useNotificationsStore = create<NotificationsState>((set) => ({
  readNotificationIds: [],
  markAsRead: (id) =>
    set((state) => ({
      readNotificationIds: state.readNotificationIds.includes(id)
        ? state.readNotificationIds
        : [...state.readNotificationIds, id],
    })),
  markSourceInsightAsRead: (sourceInsightId) =>
    set((state) => {
      const id = `insight:${sourceInsightId}`;
      return {
        readNotificationIds: state.readNotificationIds.includes(id)
          ? state.readNotificationIds
          : [...state.readNotificationIds, id],
      };
    }),
  markAllAsRead: (ids) =>
    set((state) => ({
      readNotificationIds: Array.from(new Set([...state.readNotificationIds, ...ids])),
    })),
  resetNotifications: () => set({ readNotificationIds: [] }),
}));
