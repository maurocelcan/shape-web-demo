"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Home, Building2, MapPin, UserCog, Users, Dumbbell,
  CalendarDays, BarChart2, ClipboardList, CreditCard,
  Ticket, Settings, PanelLeftClose, PanelLeftOpen, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useUIStore } from "@/stores/ui-store";
import { NAV_ITEMS } from "@/lib/navigation";
import { UserMenu } from "@/components/ui/user-menu";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Home, Building2, MapPin, UserCog, Users, Dumbbell,
  CalendarDays, BarChart2, ClipboardList, CreditCard, Ticket, Settings,
};

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const {
    sidebarCollapsed,
    toggleSidebar,
    setSidebarCollapsed,
    sidebarMobileOpen,
    setSidebarMobileOpen,
  } = useUIStore();

  // Init collapsed state from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("shape_sidebar_collapsed");
    if (saved === "true") setSidebarCollapsed(true);
  }, [setSidebarCollapsed]);

  // Persist collapsed state to localStorage
  useEffect(() => {
    localStorage.setItem("shape_sidebar_collapsed", String(sidebarCollapsed));
  }, [sidebarCollapsed]);

  // Close mobile sidebar on route change
  useEffect(() => {
    setSidebarMobileOpen(false);
  }, [pathname, setSidebarMobileOpen]);

  const visibleItems = NAV_ITEMS.filter(
    (item) => user && item.roles.includes(user.role)
  );

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "flex flex-col bg-[#111113] border-r border-[#252529]",
          // Mobile: fixed overlay
          "fixed inset-y-0 left-0 z-50",
          // Desktop: in-flow
          "lg:relative lg:inset-auto lg:z-auto",
          // Width: desktop only (mobile always 200px when visible)
          "w-[200px]",
          sidebarCollapsed && "lg:w-16",
          // Mobile slide
          sidebarMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          // Transitions: translate on mobile, width on desktop
          "transition-[transform,width] duration-200 ease-in-out"
        )}
      >
        {/* Header: logo + toggle */}
        <div className={cn(
          "flex h-14 shrink-0 items-center border-b border-[#252529]",
          sidebarCollapsed ? "lg:justify-center lg:px-2 px-4 justify-between" : "justify-between px-4"
        )}>
          {/* Logo */}
          <div className={cn("overflow-hidden", sidebarCollapsed ? "lg:hidden" : "")}>
            <Image
              src="/shape-logo.png"
              alt="Shape"
              width={110}
              height={28}
              className="h-7 w-auto object-contain"
              priority
            />
          </div>
          {/* Isotipo — only when collapsed on desktop */}
          <div className={cn("hidden", sidebarCollapsed ? "lg:flex items-center" : "")}>
            <Image
              src="/shape-isotipo.png"
              alt="Shape"
              width={28}
              height={28}
              className="h-7 w-auto object-contain"
              priority
            />
          </div>

          {/* Desktop toggle */}
          <button
            onClick={toggleSidebar}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg text-[#555566] transition-colors hover:bg-[#1C1C1F] hover:text-[#B0B0CC]"
            aria-label={sidebarCollapsed ? "Expandir sidebar" : "Colapsar sidebar"}
          >
            {sidebarCollapsed
              ? <PanelLeftOpen className="h-4 w-4" />
              : <PanelLeftClose className="h-4 w-4" />
            }
          </button>

          {/* Mobile close */}
          <button
            onClick={() => setSidebarMobileOpen(false)}
            className="flex lg:hidden h-7 w-7 items-center justify-center rounded-lg text-[#555566] hover:bg-[#1C1C1F] hover:text-[#B0B0CC]"
            aria-label="Cerrar menú"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto overflow-x-hidden px-2 py-2">
          {visibleItems.map((item) => {
            const Icon = ICON_MAP[item.icon];
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                title={sidebarCollapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg py-2 text-[13px] font-medium transition-colors",
                  sidebarCollapsed ? "lg:justify-center lg:px-2 px-3" : "px-3",
                  isActive
                    ? "bg-[#9745F5]/18 text-white shadow-[inset_0_0_0_1px_rgba(151,69,245,0.16)]"
                    : "text-[#8888AA] hover:bg-[#1C1C1F] hover:text-[#F0F0F5]"
                )}
              >
                {Icon && (
                  <Icon
                    className={cn(
                      "h-[15px] w-[15px] shrink-0",
                      isActive ? "text-[#B985FF]" : "text-[#6B6B8A]"
                    )}
                  />
                )}
                <span className={cn("truncate", sidebarCollapsed && "lg:hidden")}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Footer: user menu */}
        <div className="shrink-0 border-t border-[#252529] px-2 py-3">
          <UserMenu variant="sidebar" placement="top" collapsed={sidebarCollapsed} />
        </div>
      </aside>
    </>
  );
}
