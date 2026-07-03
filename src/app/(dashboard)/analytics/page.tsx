"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { FileText, TrendingUp, Users, CreditCard, Dumbbell, Building2, BarChart2, BookOpen } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useChainsStore } from "@/stores/chains-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useMembersStore } from "@/stores/members-store";
import { useCoachesStore } from "@/stores/coaches-store";
import { useClassesStore } from "@/stores/classes-store";
import { useRoutinesStore } from "@/stores/routines-store";
import { usePaymentsStore } from "@/stores/payments-store";
import { useMembershipPlansStore } from "@/stores/membership-plans-store";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/ui/access-denied";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonAnalyticsPage } from "@/components/loaders/skeleton";
import { SectionHero } from "@/components/ui/section-hero";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { DashboardChart } from "@/features/dashboard/dashboard-chart";
import { AnalyticsBarChart } from "@/components/analytics/analytics-bar-chart";
import { AnalyticsDonutChart, AnalyticsHorizontalBar } from "@/components/analytics/analytics-donut-chart";
import { AnalyticsKpiCard } from "@/components/analytics/analytics-kpi-card";
import { ReportPreviewModal } from "@/components/analytics/report-preview-modal";
import { getAnalyticsData, formatCurrency } from "@/lib/analytics/analytics-engine";
import { InsightsSection } from "@/components/insights/insights-section";
import { generateInsightsForUser } from "@/lib/insights/insights-engine";
import { useInsightsData } from "@/lib/insights/use-insights-data";
import { cn } from "@/lib/utils";

const PERIOD_FILTERS = [
  { value: "month", label: "Este mes" },
  { value: "quarter", label: "Trimestre" },
  { value: "half", label: "Semestre" },
  { value: "year", label: "Año 2026" },
];

const ROLE_HEADER: Record<string, { title: string; subtitle: string; eyebrow: string }> = {
  shape_super_admin: {
    eyebrow: "ANÁLISIS GLOBAL",
    title: "VISIÓN CONSOLIDADA",
    subtitle: "Vista global de cadenas, sedes, socios, pagos y operación.",
  },
  chain_admin: {
    eyebrow: "ANÁLISIS DE CADENA",
    title: "TU CADENA",
    subtitle: "Indicadores de operación, socios y finanzas de tu cadena.",
  },
  branch_admin: {
    eyebrow: "ANÁLISIS DE SEDE",
    title: "TU SEDE",
    subtitle: "Seguimiento operativo de socios, clases, pagos y ocupación.",
  },
  coach: {
    eyebrow: "ANÁLISIS DEL ENTRENADOR",
    title: "TUS ALUMNOS",
    subtitle: "Tus alumnos, rutinas, clases y evolución de la semana.",
  },
  finance_staff: {
    eyebrow: "ANÁLISIS FINANCIERO",
    title: "FINANZAS",
    subtitle: "Pagos, membresías, mora, ingresos y cobranzas.",
  },
};

function filterSeriesByPeriod(series: { label: string; value: number }[], period: string) {
  if (period === "month") return series.slice(-1);
  if (period === "quarter") return series.slice(-3);
  if (period === "half" || period === "year") return series;
  return series;
}

const ROLE_TABS: Record<string, string[]> = {
  shape_super_admin: ["Resumen", "Socios", "Finanzas", "Cadenas", "Sedes", "Clases", "Rutinas", "Insights"],
  chain_admin: ["Resumen", "Socios", "Finanzas", "Sedes", "Clases", "Rutinas", "Insights"],
  branch_admin: ["Resumen", "Socios", "Clases", "Capacidad", "Pagos", "Insights"],
  coach: ["Resumen", "Alumnos", "Rutinas", "Clases", "Insights"],
  finance_staff: ["Resumen", "Ingresos", "Pagos", "Membresías", "Mora", "Insights"],
};

function SectionBlock({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-[#161618] border border-[#28282C] p-5">
      <p className="font-[var(--font-bebas)] text-xl tracking-wide text-white mb-0.5">{title}</p>
      {subtitle && <p className="text-[11px] text-[#555570] mb-4">{subtitle}</p>}
      {!subtitle && <div className="mb-4" />}
      {children}
    </div>
  );
}

function PaymentStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: "success" | "warning" | "error" | "default" }> = {
    paid: { label: "Pagado", variant: "success" },
    pending: { label: "Pendiente", variant: "warning" },
    overdue: { label: "Vencido", variant: "error" },
    cancelled: { label: "Cancelado", variant: "default" },
  };
  const s = map[status] ?? { label: status, variant: "default" as const };
  return <Badge variant={s.variant}>{s.label}</Badge>;
}

export default function AnalyticsPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const chains = useChainsStore((s) => s.chains);
  const branches = useBranchesStore((s) => s.branches);
  const members = useMembersStore((s) => s.members);
  const coaches = useCoachesStore((s) => s.coaches);
  const classes = useClassesStore((s) => s.classes);
  const routines = useRoutinesStore((s) => s.routines);
  const payments = usePaymentsStore((s) => s.payments);
  const membershipPlans = useMembershipPlansStore((s) => s.plans);
  const insightsData = useInsightsData();
  const { isLoading } = useSectionLoading("analytics");

  const [period, setPeriod] = useState("month");
  const [tab, setTab] = useState("Resumen");
  const [reportOpen, setReportOpen] = useState(false);

  const data = useMemo(() => {
    if (!user) return null;
    return getAnalyticsData(user, { chains, branches, members, coaches, classes, routines, payments, membershipPlans });
  }, [user, chains, branches, members, coaches, classes, routines, payments, membershipPlans]);

  const insights = useMemo(() => {
    if (!user || !insightsData) return [];
    return generateInsightsForUser(user, insightsData);
  }, [user, insightsData]);

  if (!user || !can(user, "analytics:view")) return <AccessDenied />;
  if (isLoading) return <SkeletonAnalyticsPage />;
  if (!data) return null;

  const header = ROLE_HEADER[user.role] ?? ROLE_HEADER.shape_super_admin;
  const tabs = ROLE_TABS[user.role] ?? ROLE_TABS.shape_super_admin;

  // Filter chart series by selected period
  const membersSeries = filterSeriesByPeriod(data.membersGrowthSeries, period);
  const revSeries = filterSeriesByPeriod(data.revenueSeries, period);
  const classesSeries = filterSeriesByPeriod(data.classesSeries, period);
  const routinesSeries = filterSeriesByPeriod(data.routinesSeries, period);

  const kpiCols =
    data.kpis.length <= 4 ? "sm:grid-cols-2 lg:grid-cols-4"
    : data.kpis.length <= 6 ? "sm:grid-cols-3 lg:grid-cols-6"
    : "sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6";

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <SectionHero
        eyebrow={header.eyebrow}
        title={header.title}
        description={header.subtitle}
        action={
          <Button variant="primary" size="sm" onClick={() => setReportOpen(true)}>
            <FileText className="h-3.5 w-3.5" />
            Exportar informe
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <FilterTabs tabs={PERIOD_FILTERS} value={period} onChange={setPeriod} />
        {data.scopedChains.length > 0 && user.role === "shape_super_admin" && (
          <div className="flex items-center gap-1.5 rounded-lg bg-[#161618] border border-[#28282C] px-3 py-1.5">
            <Building2 className="h-3 w-3 text-[#555570]" />
            <span className="text-[11px] text-[#8888AA]">{data.scopedChains.length} cadenas</span>
          </div>
        )}
        {data.scopedBranches.length > 0 && (
          <div className="flex items-center gap-1.5 rounded-lg bg-[#161618] border border-[#28282C] px-3 py-1.5">
            <TrendingUp className="h-3 w-3 text-[#555570]" />
            <span className="text-[11px] text-[#8888AA]">{data.scopedBranches.length} sedes activas</span>
          </div>
        )}
      </div>

      {/* KPI Grid */}
      <div className={cn("grid grid-cols-2 gap-3", kpiCols)}>
        {data.kpis.map((kpi) => (
          <AnalyticsKpiCard key={kpi.label} kpi={kpi} />
        ))}
      </div>

      {/* Internal Tabs */}
      <div className="flex gap-0 overflow-x-auto border-b border-[#28282C] scrollbar-hide">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "shrink-0 px-4 py-2.5 text-[12px] font-semibold transition-colors border-b-2 -mb-px whitespace-nowrap",
              tab === t
                ? "border-[#9745F5] text-white"
                : "border-transparent text-[#555570] hover:text-[#8888AA]",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {/* ── TAB: Resumen ───────────────────────────────────────────────────────── */}
      {tab === "Resumen" && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {membersSeries.length > 0 && (
              <SectionBlock title="EVOLUCIÓN DE SOCIOS" subtitle="Crecimiento acumulado 2026">
                <DashboardChart data={membersSeries} color="#44C8F5" label="Socios" />
              </SectionBlock>
            )}
            {revSeries.length > 0 && (
              <SectionBlock title="INGRESOS COBRADOS" subtitle="Facturación mensual 2026">
                <DashboardChart data={revSeries} color="#9745F5" label="Facturación" />
              </SectionBlock>
            )}
            {revSeries.length === 0 && (
              <SectionBlock title="RUTINAS ASIGNADAS" subtitle="Crecimiento de rutinas">
                <AnalyticsBarChart data={routinesSeries} color="#9745F5" label="Rutinas" />
              </SectionBlock>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {data.paymentStatusDist.length > 0 && (
              <SectionBlock title="ESTADO DE PAGOS" subtitle="Distribución de pagos del período">
                <AnalyticsDonutChart data={data.paymentStatusDist} />
              </SectionBlock>
            )}
            {data.membershipDist.length > 0 && (
              <SectionBlock title="PLANES DE MEMBRESÍA" subtitle="Distribución de socios por plan">
                <AnalyticsDonutChart data={data.membershipDist} />
              </SectionBlock>
            )}
            {data.memberStatusDist.length > 0 && (
              <SectionBlock title="ESTADO DE SOCIOS" subtitle="Distribución por estado">
                <AnalyticsDonutChart data={data.memberStatusDist} />
              </SectionBlock>
            )}
          </div>

          {/* Quick stats grid */}
          {(data.membersWithoutRoutine.length > 0 || data.membersWithoutCoach.length > 0 || data.overduePayments.length > 0) && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {data.membersWithoutRoutine.length > 0 && (
                <div className="rounded-2xl bg-[#161618] border border-[#28282C] p-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-400/10">
                    <Dumbbell className="h-5 w-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-[22px] font-[var(--font-bebas)] text-orange-400 leading-none">{data.membersWithoutRoutine.length}</p>
                    <p className="text-[11px] text-[#8888AA]">socios sin rutina</p>
                  </div>
                  <Button size="sm" variant="outline" className="ml-auto shrink-0" onClick={() => router.push("/routines")}>
                    Ver
                  </Button>
                </div>
              )}
              {data.overduePayments.length > 0 && (
                <div className="rounded-2xl bg-[#161618] border border-[#28282C] p-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-400/10">
                    <CreditCard className="h-5 w-5 text-red-400" />
                  </div>
                  <div>
                    <p className="text-[22px] font-[var(--font-bebas)] text-red-400 leading-none">{data.overduePayments.length}</p>
                    <p className="text-[11px] text-[#8888AA]">pagos vencidos</p>
                  </div>
                  <Button size="sm" variant="outline" className="ml-auto shrink-0" onClick={() => router.push("/payments")}>
                    Ver
                  </Button>
                </div>
              )}
              {data.pendingPayments.length > 0 && (
                <div className="rounded-2xl bg-[#161618] border border-[#28282C] p-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-yellow-400/10">
                    <CreditCard className="h-5 w-5 text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-[22px] font-[var(--font-bebas)] text-yellow-400 leading-none">{data.pendingPayments.length}</p>
                    <p className="text-[11px] text-[#8888AA]">pagos pendientes — {formatCurrency(data.pendingAmount)}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── TAB: Socios / Alumnos ──────────────────────────────────────────────── */}
      {(tab === "Socios" || tab === "Alumnos") && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <SectionBlock title="EVOLUCIÓN DE SOCIOS" subtitle="Crecimiento mensual 2026">
              <DashboardChart data={membersSeries} color="#44C8F5" label="Socios" />
            </SectionBlock>
            <SectionBlock title="DISTRIBUCIÓN POR PLAN" subtitle="Socios en el período actual">
              <AnalyticsDonutChart data={data.membershipDist} />
            </SectionBlock>
          </div>

          {/* Recent members */}
          <SectionBlock title="SOCIOS RECIENTES" subtitle={`Últimas incorporaciones — ${data.recentMembers.length} registros`}>
            <div className="flex flex-col divide-y divide-[#202022]">
              {data.recentMembers.length === 0 ? (
                <p className="text-[12px] text-[#555570] py-4 text-center">Sin socios registrados en el período</p>
              ) : data.recentMembers.map((m) => (
                <div key={m.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <Avatar name={m.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-white truncate">{m.name}</p>
                    <p className="text-[11px] text-[#555570]">{m.joinedAt}</p>
                  </div>
                  <Badge variant={m.status === "active" ? "success" : m.status === "pending" ? "warning" : "default"}>
                    {m.membershipType}
                  </Badge>
                  <button
                    className="text-[11px] text-[#555570] hover:text-white transition-colors"
                    onClick={() => router.push(`/members/${m.id}`)}
                  >
                    Ver →
                  </button>
                </div>
              ))}
            </div>
          </SectionBlock>

          {data.membersWithoutRoutine.length > 0 && (
            <SectionBlock title="SOCIOS SIN RUTINA" subtitle="Alumnos activos que aún no tienen rutina asignada">
              <div className="flex flex-col divide-y divide-[#202022]">
                {data.membersWithoutRoutine.map((m) => (
                  <div key={m.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <Avatar name={m.name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-white truncate">{m.name}</p>
                      <p className="text-[11px] text-[#555570]">{m.email}</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => router.push(`/members/${m.id}`)}>
                      Asignar rutina
                    </Button>
                  </div>
                ))}
              </div>
            </SectionBlock>
          )}
        </div>
      )}

      {/* ── TAB: Finanzas / Ingresos ───────────────────────────────────────────── */}
      {(tab === "Finanzas" || tab === "Ingresos") && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <SectionBlock title="INGRESOS COBRADOS" subtitle="Facturación mensual 2026">
              <DashboardChart data={revSeries} color="#22C55E" label="Facturación" />
            </SectionBlock>
            <SectionBlock title="ESTADO DE PAGOS" subtitle="Distribución por estado">
              <AnalyticsDonutChart data={data.paymentStatusDist} />
            </SectionBlock>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#161618] border border-[#28282C] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-2">Cobrado</p>
              <p className="font-[var(--font-bebas)] text-3xl text-green-400 leading-none">{formatCurrency(data.paidRevenue)}</p>
              <p className="text-[11px] text-[#555570] mt-1">tasa {data.collectionRate}%</p>
            </div>
            <div className="rounded-2xl bg-[#161618] border border-[#28282C] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-2">Pendiente</p>
              <p className="font-[var(--font-bebas)] text-3xl text-yellow-400 leading-none">{formatCurrency(data.pendingAmount)}</p>
              <p className="text-[11px] text-[#555570] mt-1">{data.pendingPayments.length} pagos</p>
            </div>
            <div className="rounded-2xl bg-[#161618] border border-[#28282C] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-2">Vencido</p>
              <p className="font-[var(--font-bebas)] text-3xl text-red-400 leading-none">{formatCurrency(data.overdueAmount)}</p>
              <p className="text-[11px] text-[#555570] mt-1">{data.overduePayments.length} pagos</p>
            </div>
          </div>

          {data.paymentMethodDist.length > 0 && (
            <SectionBlock title="MÉTODOS DE PAGO" subtitle="Distribución de pagos cobrados por método">
              <AnalyticsDonutChart data={data.paymentMethodDist} />
            </SectionBlock>
          )}
        </div>
      )}

      {/* ── TAB: Cadenas ──────────────────────────────────────────────────────── */}
      {tab === "Cadenas" && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <SectionBlock title="CADENAS POR SOCIOS" subtitle="Ranking de cadenas por volumen total">
              <div className="flex flex-col gap-4">
                {data.chainRankings.map((r) => (
                  <AnalyticsHorizontalBar
                    key={r.id}
                    label={r.name}
                    value={r.value}
                    max={r.max}
                    color={r.color ?? "#9745F5"}
                    onClick={() => router.push(`/chains/${r.id}`)}
                  />
                ))}
              </div>
            </SectionBlock>
            <SectionBlock title="DISTRIBUCIÓN DE SOCIOS" subtitle="Participación por cadena">
              <AnalyticsDonutChart
                data={data.chainRankings.map((r) => ({
                  label: r.name,
                  value: r.value,
                  color: r.color ?? "#9745F5",
                }))}
              />
            </SectionBlock>
          </div>

          <SectionBlock title="DETALLE POR CADENA" subtitle="Resumen operativo de cada cadena">
            <div className="divide-y divide-[#202022]">
              {data.scopedChains.map((chain) => {
                const chainBranches = data.scopedBranches.filter(
                  (b) => branches.find((br) => br.id === b.id)?.chainId === chain.id,
                );
                return (
                  <div key={chain.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[13px] font-bold text-white"
                      style={{ background: chain.color + "25", color: chain.color }}
                    >
                      {chain.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-white">{chain.name}</p>
                      <p className="text-[11px] text-[#555570]">{chainBranches.length} sedes activas</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[15px] font-bold text-white">{chain.totalMembers.toLocaleString()}</p>
                      <p className="text-[10px] text-[#555570]">socios</p>
                    </div>
                    <button
                      className="text-[11px] text-[#555570] hover:text-white transition-colors shrink-0"
                      onClick={() => router.push(`/chains/${chain.id}`)}
                    >
                      Ver →
                    </button>
                  </div>
                );
              })}
            </div>
          </SectionBlock>
        </div>
      )}

      {/* ── TAB: Sedes ────────────────────────────────────────────────────────── */}
      {tab === "Sedes" && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <SectionBlock title="SEDES POR SOCIOS" subtitle="Ranking por volumen de socios">
              <div className="flex flex-col gap-4">
                {data.branchRankings.map((r) => (
                  <AnalyticsHorizontalBar
                    key={r.id}
                    label={r.name}
                    value={r.value}
                    max={r.max}
                    color="#9745F5"
                    onClick={() => router.push(`/branches/${r.id}`)}
                  />
                ))}
              </div>
            </SectionBlock>
            <SectionBlock title="OCUPACIÓN POR SEDE" subtitle="% socios vs capacidad">
              <div className="flex flex-col gap-4">
                {data.occupancyRankings.map((r) => (
                  <AnalyticsHorizontalBar
                    key={r.id}
                    label={r.name}
                    value={r.value}
                    max={100}
                    color={r.value >= 80 ? "#EF4444" : r.value >= 60 ? "#F59E0B" : "#22C55E"}
                    sub={`${r.sub ?? ""}%`}
                    onClick={() => router.push(`/branches/${r.id}`)}
                  />
                ))}
              </div>
            </SectionBlock>
          </div>

          <SectionBlock title="DETALLE DE SEDES" subtitle="Vista operativa de sedes activas">
            <div className="divide-y divide-[#202022]">
              {data.scopedBranches.slice(0, 10).map((b) => {
                const occ = Math.round((b.membersCount / b.capacity) * 100);
                return (
                  <div key={b.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-white">{b.name}</p>
                      <p className="text-[11px] text-[#555570]">{b.city} · {b.coachesCount} entrenadores</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[13px] font-semibold text-white">{b.membersCount}</p>
                      <p className="text-[10px] text-[#555570]">socios</p>
                    </div>
                    <div className="w-16 text-right shrink-0">
                      <p className={cn("text-[13px] font-semibold",
                        occ >= 80 ? "text-red-400" : occ >= 60 ? "text-yellow-400" : "text-green-400"
                      )}>{occ}%</p>
                      <p className="text-[10px] text-[#555570]">ocupación</p>
                    </div>
                    <button
                      className="text-[11px] text-[#555570] hover:text-white transition-colors shrink-0"
                      onClick={() => router.push(`/branches/${b.id}`)}
                    >
                      Ver →
                    </button>
                  </div>
                );
              })}
            </div>
          </SectionBlock>
        </div>
      )}

      {/* ── TAB: Capacidad ────────────────────────────────────────────────────── */}
      {tab === "Capacidad" && (
        <div className="flex flex-col gap-5">
          <SectionBlock title="OCUPACIÓN POR SEDE" subtitle="Socios activos vs capacidad total">
            <div className="flex flex-col gap-4">
              {data.occupancyRankings.map((r) => (
                <div key={r.id}>
                  <AnalyticsHorizontalBar
                    label={r.name}
                    value={r.value}
                    max={100}
                    color={r.value >= 80 ? "#EF4444" : r.value >= 60 ? "#F59E0B" : "#22C55E"}
                    sub={`${r.sub ?? ""} socios`}
                  />
                </div>
              ))}
            </div>
          </SectionBlock>
        </div>
      )}

      {/* ── TAB: Clases ───────────────────────────────────────────────────────── */}
      {tab === "Clases" && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <SectionBlock title="CLASES POR MES" subtitle="Tendencia de clases activas 2026">
              <AnalyticsBarChart data={classesSeries} color="#44C8F5" label="Clases" />
            </SectionBlock>
            <SectionBlock title="DISTRIBUCIÓN POR TIPO" subtitle="Clases según disciplina">
              <AnalyticsDonutChart data={data.classTypeDist} />
            </SectionBlock>
          </div>

          <SectionBlock title="CLASES RECIENTES" subtitle={`Total: ${data.scopedClasses.length} clases en el scope`}>
            {data.scopedClasses.length === 0 ? (
              <p className="text-[12px] text-[#555570] py-4 text-center">Sin clases en el período</p>
            ) : (
              <div className="divide-y divide-[#202022]">
                {data.scopedClasses.slice(0, 8).map((c) => {
                  const occ = c.capacity > 0 ? Math.round((c.enrolled / c.capacity) * 100) : 0;
                  return (
                    <div key={c.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-white truncate">{c.name}</p>
                        <p className="text-[11px] text-[#555570]">{c.scheduledAt} · {c.durationMinutes}min</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[12px] font-semibold text-white">{c.enrolled}/{c.capacity}</p>
                        <p className={cn("text-[10px]", occ >= 90 ? "text-red-400" : occ >= 70 ? "text-yellow-400" : "text-green-400")}>{occ}% llena</p>
                      </div>
                      <button
                        className="text-[11px] text-[#555570] hover:text-white transition-colors shrink-0"
                        onClick={() => router.push(`/classes/${c.id}`)}
                      >
                        Ver →
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionBlock>
        </div>
      )}

      {/* ── TAB: Rutinas ──────────────────────────────────────────────────────── */}
      {tab === "Rutinas" && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <SectionBlock title="RUTINAS ASIGNADAS" subtitle="Crecimiento de asignaciones 2026">
              <AnalyticsBarChart data={routinesSeries} color="#9745F5" label="Rutinas" />
            </SectionBlock>
            <SectionBlock title="DISTRIBUCIÓN POR OBJETIVO" subtitle="Rutinas según objetivo de entrenamiento">
              <AnalyticsDonutChart data={data.routineObjectiveDist} />
            </SectionBlock>
          </div>

          <SectionBlock title="RUTINAS ACTIVAS" subtitle={`Total: ${data.scopedRoutines.filter((r) => r.status === "active").length} activas`}>
            {data.scopedRoutines.length === 0 ? (
              <p className="text-[12px] text-[#555570] py-4 text-center">Sin rutinas en el scope</p>
            ) : (
              <div className="divide-y divide-[#202022]">
                {data.scopedRoutines.filter((r) => r.status === "active").slice(0, 8).map((r) => (
                  <div key={r.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#9745F5]/15">
                      <Dumbbell className="h-4 w-4 text-[#9745F5]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-white truncate">{r.name}</p>
                      <p className="text-[11px] text-[#555570]">{r.weeksDuration} sem · {r.daysPerWeek}d/sem</p>
                    </div>
                    <Badge variant="success">Activa</Badge>
                    <button
                      className="text-[11px] text-[#555570] hover:text-white transition-colors shrink-0"
                      onClick={() => router.push(`/routines/${r.id}`)}
                    >
                      Ver →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SectionBlock>
        </div>
      )}

      {/* ── TAB: Pagos ────────────────────────────────────────────────────────── */}
      {tab === "Pagos" && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <SectionBlock title="ESTADO DE PAGOS" subtitle="Distribución del período">
              <AnalyticsDonutChart data={data.paymentStatusDist} />
            </SectionBlock>
            {data.paymentMethodDist.length > 0 && (
              <SectionBlock title="MÉTODOS DE PAGO" subtitle="Cómo pagan los socios">
                <AnalyticsDonutChart data={data.paymentMethodDist} />
              </SectionBlock>
            )}
          </div>

          <SectionBlock title="TODOS LOS PAGOS" subtitle={`${data.scopedPayments.length} registros en el scope`}>
            <div className="divide-y divide-[#202022]">
              {data.scopedPayments.length === 0 ? (
                <p className="text-[12px] text-[#555570] py-4 text-center">Sin pagos en este scope</p>
              ) : data.scopedPayments.slice(0, 10).map((p) => (
                <div key={p.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-white truncate">{p.memberName}</p>
                    <p className="text-[11px] text-[#555570]">{p.membershipType} · {p.dueDate}</p>
                  </div>
                  <p className="text-[13px] font-semibold text-white shrink-0">${p.amount.toLocaleString("es-AR")}</p>
                  <PaymentStatusBadge status={p.status} />
                  <button
                    className="text-[11px] text-[#555570] hover:text-white transition-colors shrink-0"
                    onClick={() => router.push(`/payments/${p.id}`)}
                  >
                    Ver →
                  </button>
                </div>
              ))}
            </div>
          </SectionBlock>
        </div>
      )}

      {/* ── TAB: Membresías ───────────────────────────────────────────────────── */}
      {tab === "Membresías" && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <SectionBlock title="DISTRIBUCIÓN DE PLANES" subtitle="Socios por tipo de membresía">
              <AnalyticsDonutChart data={data.membershipDist} />
            </SectionBlock>
            <SectionBlock title="PLANES ACTIVOS" subtitle={`${data.scopedPlans.filter((p) => p.status === "active").length} planes disponibles`}>
              <div className="flex flex-col gap-3">
                {data.scopedPlans.filter((p) => p.status === "active").map((plan) => (
                  <div key={plan.id} className="flex items-center gap-3 rounded-xl bg-[#1C1C1F] px-4 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-semibold text-white truncate">{plan.name}</p>
                      <p className="text-[10px] text-[#555570]">{plan.billingPeriod}</p>
                    </div>
                    <p className="text-[13px] font-bold text-[#9745F5] shrink-0">${plan.price.toLocaleString("es-AR")}</p>
                    <button
                      className="text-[11px] text-[#555570] hover:text-white transition-colors shrink-0"
                      onClick={() => router.push(`/membership-plans/${plan.id}`)}
                    >
                      Ver →
                    </button>
                  </div>
                ))}
              </div>
            </SectionBlock>
          </div>
        </div>
      )}

      {/* ── TAB: Mora ─────────────────────────────────────────────────────────── */}
      {tab === "Mora" && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#161618] border border-red-400/20 p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-2">Pagos vencidos</p>
              <p className="font-[var(--font-bebas)] text-4xl text-red-400 leading-none">{data.overduePayments.length}</p>
            </div>
            <div className="rounded-2xl bg-[#161618] border border-red-400/20 p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-2">Monto vencido</p>
              <p className="font-[var(--font-bebas)] text-4xl text-red-400 leading-none">{formatCurrency(data.overdueAmount)}</p>
            </div>
            <div className="rounded-2xl bg-[#161618] border border-[#28282C] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-2">Tasa de cobranza</p>
              <p className="font-[var(--font-bebas)] text-4xl leading-none" style={{ color: data.collectionRate >= 85 ? "#22C55E" : "#EF4444" }}>{data.collectionRate}%</p>
            </div>
          </div>

          <SectionBlock title="PAGOS VENCIDOS" subtitle="Cobros que requieren atención inmediata">
            {data.overduePayments.length === 0 ? (
              <p className="text-[12px] text-green-400 py-4 text-center">Sin pagos vencidos — excelente cobranza</p>
            ) : (
              <div className="divide-y divide-[#202022]">
                {data.overduePayments.map((p) => (
                  <div key={p.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-white truncate">{p.memberName}</p>
                      <p className="text-[11px] text-[#555570]">{p.membershipType} · Venció: {p.dueDate}</p>
                      {p.notes && <p className="text-[10px] text-orange-400 mt-0.5">{p.notes}</p>}
                    </div>
                    <p className="text-[13px] font-bold text-red-400 shrink-0">${p.amount.toLocaleString("es-AR")}</p>
                    <Button size="sm" variant="danger" onClick={() => router.push(`/payments/${p.id}`)}>
                      Gestionar
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </SectionBlock>
        </div>
      )}

      {/* ── TAB: Insights ─────────────────────────────────────────────────────── */}
      {tab === "Insights" && (
        <InsightsSection
          title="Alertas y oportunidades"
          subtitle="Señales detectadas en el período según tu rol y alcance."
          insights={insights}
          maxItems={20}
        />
      )}

      {/* Report Modal */}
      <ReportPreviewModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        user={user}
        data={data}
        period={period}
      />
    </div>
  );
}
