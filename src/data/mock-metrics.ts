import type { MetricCard, ChartDataPoint } from "@/types";

export const dashboardMetrics: MetricCard[] = [
  {
    id: "total-members",
    label: "Socios Activos",
    value: "555",
    change: 12,
    changeLabel: "vs mes anterior",
    trend: "up",
  },
  {
    id: "revenue",
    label: "Facturación Mensual",
    value: "$4.285.000",
    change: 8,
    changeLabel: "vs mes anterior",
    trend: "up",
  },
  {
    id: "classes",
    label: "Clases este mes",
    value: "148",
    change: -3,
    changeLabel: "vs mes anterior",
    trend: "down",
  },
  {
    id: "retention",
    label: "Retención",
    value: "91%",
    change: 2,
    changeLabel: "vs mes anterior",
    trend: "up",
  },
];

export const revenueChartData: ChartDataPoint[] = [
  { label: "Ene", value: 3200000 },
  { label: "Feb", value: 3400000 },
  { label: "Mar", value: 3800000 },
  { label: "Abr", value: 3600000 },
  { label: "May", value: 4100000 },
  { label: "Jun", value: 4285000 },
];

export const membersChartData: ChartDataPoint[] = [
  { label: "Ene", value: 480, secondary: 30 },
  { label: "Feb", value: 495, secondary: 25 },
  { label: "Mar", value: 510, secondary: 20 },
  { label: "Abr", value: 520, secondary: 35 },
  { label: "May", value: 538, secondary: 28 },
  { label: "Jun", value: 555, secondary: 22 },
];
