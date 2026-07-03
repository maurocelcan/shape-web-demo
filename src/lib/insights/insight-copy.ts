import type { InsightCategory, InsightSeverity } from "@/types/insights";

export const INSIGHT_SEVERITY_LABEL: Record<InsightSeverity, string> = {
  critical: "Crítico",
  warning: "Atención",
  opportunity: "Oportunidad",
  info: "Info",
  success: "Buen desempeño",
};

export const INSIGHT_CATEGORY_LABEL: Record<InsightCategory, string> = {
  payments: "Riesgo financiero",
  members: "Socios",
  classes: "Clases",
  routines: "Rutinas",
  coaches: "Entrenadores",
  branches: "Sedes",
  chains: "Cadenas",
  membershipPlans: "Membresías",
  capacity: "Capacidad",
  retention: "Retención",
  operations: "Operación",
  growth: "Crecimiento",
  ai: "IA",
};

export function plural(count: number, singular: string, pluralLabel: string): string {
  return count === 1 ? singular : pluralLabel;
}
