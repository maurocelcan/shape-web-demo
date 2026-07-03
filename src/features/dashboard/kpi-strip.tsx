import { Users, Dumbbell, CalendarDays, Building2, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiItem {
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  trend?: "up" | "down";
  trendLabel?: string;
  highlight?: boolean;
}

const KPI_DATA: KpiItem[] = [
  {
    label: "TOTAL SOCIOS",
    value: "124.8K",
    sub: "+1.3K vs mes anterior",
    icon: <Users className="h-5 w-5" />,
    trend: "up",
    trendLabel: "+1.3K",
    highlight: true,
  },
  { label: "ENTRENADORES", value: "42",  icon: <Dumbbell className="h-4 w-4" /> },
  { label: "CLASES / MES",  value: "158", icon: <CalendarDays className="h-4 w-4" /> },
  { label: "SEDES ACTIVAS", value: "892", icon: <Building2 className="h-4 w-4" /> },
  { label: "CADENAS",       value: "24",  icon: <TrendingUp className="h-4 w-4" /> },
];

export function KpiStrip() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {KPI_DATA.map((kpi, i) => (
        <div
          key={i}
          className={cn(
            "flex flex-col justify-between rounded-xl p-4",
            kpi.highlight
              ? "bg-[#1A1030] ring-1 ring-[#9745F5]/30"
              : "bg-[#161618] border border-[#28282C]"
          )}
        >
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-semibold tracking-widest text-[#555570]">
              {kpi.label}
            </span>
            <span className={cn("rounded-lg p-1.5", kpi.highlight ? "bg-[#9745F5]/20 text-[#9745F5]" : "bg-[#28282C] text-[#555570]")}>
              {kpi.icon}
            </span>
          </div>
          <div className="mt-3">
            <p className={cn(
              "font-[var(--font-bebas)] leading-none tracking-wide",
              kpi.highlight ? "text-4xl sm:text-5xl text-white tabular-nums" : "text-3xl sm:text-4xl text-white tabular-nums"
            )}>
              {kpi.value}
            </p>
            {kpi.trendLabel && (
              <p className="mt-1.5 flex items-center gap-1 text-[11px] text-green-400">
                <TrendingUp className="h-3 w-3" />
                {kpi.trendLabel} sedes anterior
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
