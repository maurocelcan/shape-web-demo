"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  width?: "sm" | "md" | "lg";
  actions?: React.ReactNode;
}

const widthClasses = {
  sm: "w-full max-w-sm",
  md: "w-full max-w-md",
  lg: "w-full max-w-lg",
};

export function Drawer({ open, onClose, title, subtitle, children, width = "md", actions }: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />
      {/* Panel */}
      <div
        className={cn(
          "fixed right-0 top-0 z-50 h-full flex flex-col bg-[#181819] border-l border-[#28282C] shadow-[0_0_40px_rgba(0,0,0,0.6)] transition-transform duration-300 ease-in-out",
          widthClasses[width],
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#28282C] px-6 py-5 shrink-0">
          <div>
            <h2 className="font-[var(--font-bebas)] text-2xl tracking-wide text-white leading-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-[12px] text-[#6B6B8A]">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#555570] transition-colors hover:bg-[#28282C] hover:text-white ml-4 shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {children}
        </div>

        {/* Footer actions */}
        {actions && (
          <div className="border-t border-[#28282C] px-6 py-4 shrink-0">
            {actions}
          </div>
        )}
      </div>
    </>
  );
}

// ─── DrawerSection ─────────────────────────────────────────────────────────

interface DrawerSectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function DrawerSection({ title, children, className }: DrawerSectionProps) {
  return (
    <div className={cn("mb-5", className)}>
      <p className="mb-2.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#555570]">
        {title}
      </p>
      <div className="flex flex-col gap-1.5">{children}</div>
    </div>
  );
}

// ─── DrawerField ───────────────────────────────────────────────────────────

interface DrawerFieldProps {
  label: string;
  value?: React.ReactNode;
}

export function DrawerField({ label, value }: DrawerFieldProps) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 border-b border-[#202022]">
      <span className="text-[11px] text-[#555570] shrink-0">{label}</span>
      <span className="text-[12px] text-white text-right">{value ?? "—"}</span>
    </div>
  );
}

// ─── DrawerKpi ─────────────────────────────────────────────────────────────

interface DrawerKpiProps {
  items: Array<{ label: string; value: React.ReactNode; color?: string }>;
}

export function DrawerKpi({ items }: DrawerKpiProps) {
  return (
    <div className="grid grid-cols-2 gap-2 mb-5">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl bg-[#161618] p-3">
          <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#555570]">
            {item.label}
          </p>
          <p className={cn("mt-1.5 font-[var(--font-bebas)] text-2xl leading-none", item.color ?? "text-white")}>
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}
