"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, CreditCard, Dumbbell, Lightbulb, Target, Users } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useInsightsStore } from "@/stores/insights-store";
import { useNotificationsStore, type AppNotification } from "@/stores/notifications-store";
import { generateInsightsForUser, limitInsights } from "@/lib/insights/insights-engine";
import { useInsightsData } from "@/lib/insights/use-insights-data";
import { cn } from "@/lib/utils";
import type { Insight } from "@/types/insights";

function notificationFromInsight(insight: Insight): AppNotification {
  return {
    id: `insight:${insight.id}`,
    title: insight.title,
    description: insight.description,
    type: insight.category === "payments" ? "payment" : insight.category === "classes" ? "class" : insight.category === "routines" ? "routine" : insight.category === "members" ? "member" : "insight",
    severity: insight.severity,
    sourceInsightId: insight.id,
    href: insight.action?.href,
    actionLabel: insight.action?.label,
    read: false,
    createdAt: insight.createdAt,
  };
}

const iconMap: Record<AppNotification["type"], React.ComponentType<{ className?: string }>> = {
  insight: Lightbulb,
  system: Bell,
  payment: CreditCard,
  class: Target,
  routine: Dumbbell,
  member: Users,
};

export function NotificationsDropdown() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const user = useAuthStore((s) => s.user);
  const insightsData = useInsightsData();
  const dismissedInsightIds = useInsightsStore((s) => s.dismissedInsightIds);
  const readNotificationIds = useNotificationsStore((s) => s.readNotificationIds);
  const markAsRead = useNotificationsStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationsStore((s) => s.markAllAsRead);

  const notifications = useMemo(() => {
    if (!user) return [];
    const insights = generateInsightsForUser(user, insightsData)
      .filter((insight) => !dismissedInsightIds.includes(insight.id));
    return limitInsights(insights, 8).map((insight) => {
      const notification = notificationFromInsight(insight);
      return { ...notification, read: readNotificationIds.includes(notification.id) };
    });
  }, [dismissedInsightIds, insightsData, readNotificationIds, user]);

  const unreadCount = notifications.filter((notification) => !notification.read).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="relative flex h-8 w-8 items-center justify-center rounded-lg text-[#555570] transition-colors hover:bg-[#1C1C1F] hover:text-[#B0B0CC]"
        aria-label="Notificaciones"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#9745F5] px-1 text-[9px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button className="fixed inset-0 z-40 cursor-default" aria-label="Cerrar notificaciones" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-10 z-50 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-[#28282C] bg-[#161618] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#28282C] px-4 py-3">
              <div>
                <p className="text-[13px] font-semibold text-white">Notificaciones</p>
                <p className="text-[11px] text-[#555570]">{unreadCount > 0 ? `${unreadCount} sin leer` : "Todo leído"}</p>
              </div>
              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={() => markAllAsRead(notifications.map((notification) => notification.id))}
                  className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6B6B8A] transition-colors hover:text-white"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Marcar todas
                </button>
              )}
            </div>

            <div className="max-h-[420px] overflow-y-auto p-2">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <p className="text-[12px] font-semibold text-white">Sin novedades</p>
                  <p className="mt-1 text-[11px] text-[#555570]">No hay avisos relevantes por ahora.</p>
                </div>
              ) : notifications.map((notification) => {
                const Icon = iconMap[notification.type] ?? Lightbulb;
                return (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() => {
                      markAsRead(notification.id);
                      setOpen(false);
                      if (notification.href) router.push(notification.href);
                    }}
                    className="flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors hover:bg-[#1C1C1F]"
                  >
                    <span className={cn(
                      "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                      notification.read ? "bg-[#28282C] text-[#555570]" : "bg-[#9745F5]/15 text-[#B985FF]"
                    )}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start gap-2">
                        <span className={cn("line-clamp-1 text-[12px] font-semibold", notification.read ? "text-[#8888AA]" : "text-white")}>
                          {notification.title}
                        </span>
                        {!notification.read && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9745F5]" />}
                      </span>
                      {notification.description && (
                        <span className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-[#555570]">{notification.description}</span>
                      )}
                      {notification.actionLabel && (
                        <span className="mt-1 block text-[10px] font-semibold text-[#44C8F5]">{notification.actionLabel}</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
