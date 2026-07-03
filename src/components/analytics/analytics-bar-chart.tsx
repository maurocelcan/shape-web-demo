"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { ChartDataPoint } from "@/types";

interface AnalyticsBarChartProps {
  data: ChartDataPoint[];
  color?: string;
  label?: string;
  height?: number;
}

export function AnalyticsBarChart({
  data,
  color = "#9745F5",
  label = "Valor",
  height = 200,
}: AnalyticsBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }} barSize={24}>
        <XAxis
          dataKey="label"
          tick={{ fill: "#8888AA", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis hide />
        <Tooltip
          contentStyle={{
            background: "#202022",
            border: "1px solid #28282C",
            borderRadius: "8px",
            color: "#F0F0F5",
            fontSize: 12,
          }}
          cursor={{ fill: "rgba(255,255,255,0.04)" }}
        />
        <Bar dataKey="value" name={label} radius={[4, 4, 0, 0]}>
          {data.map((_, idx) => (
            <Cell
              key={idx}
              fill={color}
              fillOpacity={idx === data.length - 1 ? 1 : 0.6}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

interface MultiBarData {
  label: string;
  [key: string]: string | number;
}

interface AnalyticsMultiBarChartProps {
  data: MultiBarData[];
  bars: { key: string; label: string; color: string }[];
  height?: number;
}

export function AnalyticsMultiBarChart({ data, bars, height = 200 }: AnalyticsMultiBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }} barSize={16}>
        <XAxis
          dataKey="label"
          tick={{ fill: "#8888AA", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis hide />
        <Tooltip
          contentStyle={{
            background: "#202022",
            border: "1px solid #28282C",
            borderRadius: "8px",
            color: "#F0F0F5",
            fontSize: 12,
          }}
          cursor={{ fill: "rgba(255,255,255,0.04)" }}
        />
        {bars.map((b) => (
          <Bar key={b.key} dataKey={b.key} name={b.label} fill={b.color} radius={[4, 4, 0, 0]} fillOpacity={0.8} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
