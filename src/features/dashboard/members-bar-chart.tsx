"use client";

import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DashboardChart } from "./dashboard-data";
import type { DashboardSeriesMode } from "@/data/mock-dashboard";

interface TooltipProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
  formatter: (value: number) => string;
  unitLabel: string;
}

const CustomTooltip = ({ active, payload, label, formatter, unitLabel }: TooltipProps) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[#303033] bg-[#202022] px-3 py-2 text-xs">
      <p className="font-semibold text-white">{label}</p>
      <p className="text-[#9745F5]">{formatter(payload[0].value)} {unitLabel}</p>
    </div>
  );
};

interface Props {
  activeFilter: DashboardSeriesMode;
  onFilterChange: (f: DashboardSeriesMode) => void;
  chart: DashboardChart;
}

export function MembersBarChart({ activeFilter, onFilterChange, chart }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 className="font-[var(--font-bebas)] text-xl tracking-wide text-white">
            {chart.title}
          </h3>
          <p className="text-[11px] text-[#555570]">
            {chart.subtitle}
          </p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          {(["2026", "2025", "TRIMESTRAL"] as DashboardSeriesMode[]).map((f) => (
            <button
              key={f}
              onClick={() => onFilterChange(f)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                activeFilter === f
                  ? "bg-[#9745F5]/20 text-[#9745F5]"
                  : "text-[#555570] hover:text-[#8888AA]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={chart.data} barCategoryGap="30%" margin={{ top: 24, right: 8, bottom: 0, left: 8 }}>
          <XAxis
            dataKey="label"
            tick={{ fill: "#555570", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide />
          <Tooltip
            content={<CustomTooltip formatter={chart.valueFormatter} unitLabel={chart.unitLabel} />}
            cursor={{ fill: "rgba(255,255,255,0.03)" }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {chart.data.map((entry, index) => (
              <Cell
                key={`${entry.label}-${index}`}
                fill={entry.active ? chart.primaryColor : "#2D1858"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
