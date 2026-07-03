"use client";

import type { DistributionItem } from "@/lib/analytics/analytics-engine";

interface DonutChartProps {
  data: DistributionItem[];
  size?: number;
  thickness?: number;
  showLegend?: boolean;
}

export function AnalyticsDonutChart({
  data,
  size = 120,
  thickness = 20,
  showLegend = true,
}: DonutChartProps) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) {
    return (
      <div className="flex items-center justify-center text-[12px] text-[#555570]" style={{ height: size }}>
        Sin datos
      </div>
    );
  }

  const cx = size / 2;
  const cy = size / 2;
  const r = (size - thickness) / 2;
  const circumference = 2 * Math.PI * r;

  const { segments } = data.reduce<{
    segments: Array<DistributionItem & { pct: number; dashLen: number; offset: number }>;
    offset: number;
  }>((acc, d) => {
    const pct = d.value / total;
    const dashLen = pct * circumference;
    return {
      segments: [...acc.segments, { ...d, pct, dashLen, offset: acc.offset }],
      offset: acc.offset + dashLen,
    };
  }, { segments: [], offset: 0 });

  return (
    <div className="flex items-center gap-4">
      <svg
        width={size}
        height={size}
        style={{ flexShrink: 0 }}
        className="rotate-[-90deg]"
      >
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#202022" strokeWidth={thickness} />
        {segments.map((seg, i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={seg.color}
            strokeWidth={thickness}
            strokeDasharray={`${seg.dashLen - 1} ${circumference - seg.dashLen + 1}`}
            strokeDashoffset={-seg.offset}
          />
        ))}
      </svg>
      {showLegend && (
        <div className="flex flex-col gap-1.5 min-w-0">
          {data.map((d) => (
            <div key={d.label} className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ background: d.color }}
              />
              <span className="text-[11px] text-[#8888AA] truncate">{d.label}</span>
              <span className="ml-auto text-[11px] font-semibold text-white pl-2">{d.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface HorizontalBarProps {
  label: string;
  value: number;
  max: number;
  color?: string;
  sub?: string;
  onClick?: () => void;
}

export function AnalyticsHorizontalBar({ label, value, max, color = "#9745F5", sub, onClick }: HorizontalBarProps) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div
      className={onClick ? "cursor-pointer hover:opacity-80 transition-opacity" : ""}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-[12px] text-[#E0E0F0] font-medium truncate max-w-[60%]">{label}</span>
        <div className="flex items-center gap-2">
          {sub && <span className="text-[10px] text-[#555570]">{sub}</span>}
          <span className="text-[13px] font-semibold text-white">{value.toLocaleString()}</span>
        </div>
      </div>
      <div className="h-1.5 rounded-full bg-[#202022] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}
