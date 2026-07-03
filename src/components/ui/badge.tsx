import { cn } from "@/lib/utils";
import type { Status, PaymentStatus } from "@/types";

// ─── Generic Badge ───────────────────────────────────────────────────────────

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "primary" | "secondary" | "success" | "warning" | "error" | "muted";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium",
        {
          "bg-[#28282C] text-[#8888AA]": variant === "default",
          "bg-[#44C8F5]/10 text-[#44C8F5]": variant === "primary",
          "bg-[#9745F5]/10 text-[#9745F5]": variant === "secondary",
          "bg-green-500/10 text-green-400": variant === "success",
          "bg-yellow-500/10 text-yellow-400": variant === "warning",
          "bg-red-500/10 text-red-400": variant === "error",
          "bg-[#28282C] text-[#555570]": variant === "muted",
        },
        className
      )}
    >
      {children}
    </span>
  );
}

// ─── Dot Status Badge ─────────────────────────────────────────────────────────

interface DotConfig {
  label: string;
  textColor: string;
  bgColor: string;
  dotColor: string;
}

const STATUS_DOT_MAP: Record<string, DotConfig> = {
  active:      { label: "Activo",       textColor: "text-green-400",  bgColor: "bg-green-500/10",  dotColor: "bg-green-400" },
  inactive:    { label: "Inactivo",     textColor: "text-[#555570]",  bgColor: "bg-[#28282C]",     dotColor: "bg-[#555570]" },
  pending:     { label: "Pendiente",    textColor: "text-yellow-400", bgColor: "bg-yellow-500/10", dotColor: "bg-yellow-400" },
  suspended:   { label: "Suspendido",   textColor: "text-red-400",    bgColor: "bg-red-500/10",    dotColor: "bg-red-400" },
  draft:       { label: "Borrador",      textColor: "text-[#B985FF]",  bgColor: "bg-[#9745F5]/10",  dotColor: "bg-[#B985FF]" },
  operativa:   { label: "Operativa",    textColor: "text-green-400",  bgColor: "bg-green-500/10",  dotColor: "bg-green-400" },
  mantenimiento:{ label: "Mantenimiento",textColor: "text-yellow-400",bgColor: "bg-yellow-500/10", dotColor: "bg-yellow-400" },
  paid:        { label: "Pagado",       textColor: "text-green-400",  bgColor: "bg-green-500/10",  dotColor: "bg-green-400" },
  overdue:     { label: "Vencido",      textColor: "text-red-400",    bgColor: "bg-red-500/10",    dotColor: "bg-red-400" },
  cancelled:   { label: "Cancelado",    textColor: "text-[#555570]",  bgColor: "bg-[#28282C]",     dotColor: "bg-[#555570]" },
  scheduled:   { label: "Programada",   textColor: "text-[#44C8F5]",  bgColor: "bg-[#44C8F5]/10",  dotColor: "bg-[#44C8F5]" },
  in_progress: { label: "En curso",     textColor: "text-green-400",  bgColor: "bg-green-500/10",  dotColor: "bg-green-400" },
  completed:   { label: "Completada",   textColor: "text-[#555570]",  bgColor: "bg-[#28282C]",     dotColor: "bg-[#555570]" },
};

interface DotBadgeProps {
  status: string;
  className?: string;
}

export function DotBadge({ status, className }: DotBadgeProps) {
  const cfg = STATUS_DOT_MAP[status] ?? STATUS_DOT_MAP.inactive;
  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
      cfg.bgColor, cfg.textColor, className
    )}>
      <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dotColor)} />
      {cfg.label}
    </span>
  );
}

// ─── Legacy helpers (kept for compat) ────────────────────────────────────────

export function StatusBadge({ status }: { status: Status }) {
  return <DotBadge status={status} />;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <DotBadge status={status} />;
}
