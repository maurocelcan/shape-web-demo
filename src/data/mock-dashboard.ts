export type DashboardSeriesMode = "2026" | "2025" | "TRIMESTRAL";

export const dashboardMonthlyWeights: Record<"2026" | "2025", number[]> = {
  "2026": [0.58, 0.63, 0.68, 0.74, 0.82, 1],
  "2025": [0.38, 0.42, 0.48, 0.54, 0.61, 0.68, 0.72, 0.78, 0.84, 0.9, 0.95, 1],
};

export const dashboardQuarterWeights = [0.72, 0.86, 0.94, 1];

export const dashboardMonthLabels: Record<"2026" | "2025", string[]> = {
  "2026": ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN"],
  "2025": ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"],
};

export const dashboardQuarterLabels = ["Q1", "Q2", "Q3", "Q4"];
