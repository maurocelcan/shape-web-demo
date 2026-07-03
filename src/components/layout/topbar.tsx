"use client";

import { Settings, Menu } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/stores/ui-store";
import { UserMenu } from "@/components/ui/user-menu";
import { NotificationsDropdown } from "@/components/notifications/notifications-dropdown";

export function Topbar() {
  const { toggleMobileSidebar } = useUIStore();
  const router = useRouter();

  return (
    <header className="flex h-14 shrink-0 items-center gap-1 border-b border-[#252529] bg-[#111113] px-3 sm:px-4">
      {/* Mobile: hamburger */}
      <button
        onClick={toggleMobileSidebar}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#555570] transition-colors hover:bg-[#1C1C1F] hover:text-[#B0B0CC] lg:hidden"
        aria-label="Abrir menú"
      >
        <Menu className="h-4 w-4" />
      </button>

      {/* Mobile: isotipo centrado */}
      <div className="flex flex-1 items-center justify-center lg:hidden">
        <Image
          src="/shape-isotipo.png"
          alt="Shape"
          width={24}
          height={24}
          className="h-6 w-auto"
          priority
        />
      </div>

      {/* Desktop: spacer */}
      <div className="hidden flex-1 lg:block" />

      {/* Actions */}
      <div className="flex items-center gap-1">
        <NotificationsDropdown />

        {/* Settings — desktop only */}
        <button
          onClick={() => router.push("/settings")}
          className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg text-[#555570] transition-colors hover:bg-[#1C1C1F] hover:text-[#B0B0CC]"
          aria-label="Configuración"
        >
          <Settings className="h-4 w-4" />
        </button>

        {/* User menu */}
        <UserMenu variant="topbar" placement="bottom" />
      </div>
    </header>
  );
}
