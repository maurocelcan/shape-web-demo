"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { Avatar } from "./avatar";
import { ROLE_LABEL } from "@/lib/permissions";
import { User, Settings, LogOut, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface UserMenuProps {
  variant?: "topbar" | "sidebar";
  collapsed?: boolean;
  placement?: "top" | "bottom";
}

export function UserMenu({ variant = "topbar", collapsed = false, placement = "bottom" }: UserMenuProps) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  function handleLogout() {
    setOpen(false);
    logout();
    router.replace("/login");
  }

  if (!user) return null;

  const ChevronIcon = open ? ChevronUp : ChevronDown;

  return (
    <div className={cn("relative", variant === "sidebar" && "w-full")} ref={ref}>
      {/* Trigger */}
      {variant === "sidebar" ? (
        <button
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-[#1C1C1F]",
            collapsed && "justify-center px-2"
          )}
          aria-label="Menu de usuario"
          aria-expanded={open}
        >
          <Avatar name={user.name} size="sm" />
          {!collapsed && (
            <div className="min-w-0 flex-1 text-left">
              <p className="truncate text-[11px] font-semibold text-[#B0B0CC]">{user.name}</p>
              <p className="truncate text-[10px] text-[#555570]">{ROLE_LABEL[user.role]}</p>
            </div>
          )}
        </button>
      ) : (
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#1C1C1F]"
          aria-label="Menu de usuario"
          aria-expanded={open}
        >
          <Avatar name={user.name} size="sm" />
          <ChevronIcon className="h-3 w-3 text-[#555570]" />
        </button>
      )}

      {/* Dropdown */}
      {open && (
        <div
          className={cn(
            "absolute z-[60] w-56 overflow-hidden rounded-xl border border-[#303033] bg-[#1C1C1F] shadow-2xl shadow-black/50",
            placement === "top"
              ? "bottom-full mb-1.5 left-0"
              : "top-full mt-1.5 right-0"
          )}
        >
          {/* User info */}
          <div className="flex items-center gap-3 border-b border-[#28282C] px-4 py-3">
            <Avatar name={user.name} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-white">{user.name}</p>
              <p className="truncate text-[11px] text-[#8888AA]">{ROLE_LABEL[user.role]}</p>
              <p className="truncate text-[10px] text-[#555570]">{user.email}</p>
            </div>
          </div>

          {/* Items */}
          <div className="py-1">
            <button
              onClick={() => { setOpen(false); router.push("/settings"); }}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-[12px] text-[#8888AA] transition-colors hover:bg-[#1C1C1F] hover:text-white"
            >
              <User className="h-3.5 w-3.5" />
              Mi perfil
            </button>
            <button
              onClick={() => { setOpen(false); router.push("/settings"); }}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-[12px] text-[#8888AA] transition-colors hover:bg-[#1C1C1F] hover:text-white"
            >
              <Settings className="h-3.5 w-3.5" />
              Configuración
            </button>
          </div>

          <div className="border-t border-[#28282C] py-1">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-[12px] text-red-400 transition-colors hover:bg-red-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Cerrar sesión
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
