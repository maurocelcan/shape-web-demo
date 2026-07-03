"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMembershipPlansStore } from "@/stores/membership-plans-store";
import { useMembersStore } from "@/stores/members-store";
import { usePaymentsStore } from "@/stores/payments-store";
import { useChainsStore } from "@/stores/chains-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { InsightsSection } from "@/components/insights/insights-section";
import { generateInsightsForContext } from "@/lib/insights/insights-engine";
import { useInsightsData } from "@/lib/insights/use-insights-data";
import { ArrowLeft, Ticket, Users, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonDetailPage } from "@/components/loaders/skeleton";
import type { BillingPeriod } from "@/types";

const TABS = ["Overview", "Socios", "Pagos", "Configuración"] as const;
type Tab = typeof TABS[number];

const BILLING_LABELS: Record<BillingPeriod, string> = {
  monthly: "Mensual",
  quarterly: "Trimestral",
  biannual: "Semestral",
  annual: "Anual",
  single_class: "Clase única",
  daily_pass: "Pase diario",
};

const STATUS_VARIANT: Record<string, "success" | "warning" | "default"> = {
  active: "success",
  draft: "warning",
  inactive: "default",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Activo",
  draft: "Borrador",
  inactive: "Inactivo",
};

export default function MembershipPlanDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [tab, setTab] = useState<Tab>("Overview");

  const plan = useMembershipPlansStore((s) => s.plans.find((p) => p.id === id));
  const updatePlan = useMembershipPlansStore((s) => s.updatePlan);
  const members = useMembersStore((s) => s.members);
  const allPayments = usePaymentsStore((s) => s.payments);
  const chains = useChainsStore((s) => s.chains);
  const branches = useBranchesStore((s) => s.branches);
  const user = useAuthStore((s) => s.user);
  const insightsData = useInsightsData();
  const { isLoading } = useSectionLoading("membershipPlanDetail");

  if (isLoading) return <SkeletonDetailPage />;

  if (!plan) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-[#555570]">Plan no encontrado.</p>
        <Button variant="outline" onClick={() => router.back()}>Volver</Button>
      </div>
    );
  }

  const chain = chains.find((c) => c.id === plan.chainId);
  const branch = plan.branchId ? branches.find((b) => b.id === plan.branchId) : null;
  const planMembers = members.filter((m) => m.membershipType === plan.name && m.status === "active");
  const planPayments = allPayments.filter((p) => p.membershipPlanId === plan.id);
  const pendingPayments = planPayments.filter((p) => p.status === "pending");
  const overduePayments = planPayments.filter((p) => p.status === "overdue");
  const monthlyRevenue = planMembers.length * plan.price;
  const planInsights = user
    ? generateInsightsForContext({ currentUser: user, contextType: "membershipPlan", entityId: id, data: insightsData })
    : [];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button
          onClick={() => router.back()}
          className="mt-1 flex h-8 w-8 items-center justify-center rounded-lg border border-[#303033] text-[#555570] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex flex-1 items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#9745F5]/10">
            <Ticket className="h-6 w-6 text-[#9745F5]" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="font-[var(--font-bebas)] text-4xl tracking-wide text-white leading-none">
                {plan.name}
              </h1>
              <Badge variant={STATUS_VARIANT[plan.status] ?? "default"}>
                {STATUS_LABELS[plan.status] ?? plan.status}
              </Badge>
            </div>
            {plan.description && (
              <p className="text-[13px] text-[#6B6B8A] mt-0.5">{plan.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0.5 border-b border-[#28282C]">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "px-4 py-2.5 text-[12px] font-semibold transition-colors border-b-2 -mb-px",
              tab === t
                ? "border-[#9745F5] text-white"
                : "border-transparent text-[#555570] hover:text-[#8888AA]"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === "Overview" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Metrics */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-2">
            {[
              { icon: Users, label: "Socios activos", value: planMembers.length, color: "#9745F5" },
              { icon: CreditCard, label: "Ingreso mensual est.", value: `$${monthlyRevenue.toLocaleString("es-AR")}`, color: "#22C55E" },
              { icon: CreditCard, label: "Pagos pendientes", value: pendingPayments.length, color: "#F59E0B" },
              { icon: CreditCard, label: "Pagos vencidos", value: overduePayments.length, color: "#EF4444" },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="rounded-2xl bg-[#161618] border border-[#28282C] p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="h-4 w-4" style={{ color }} />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#555570]">{label}</p>
                </div>
                <p className="text-[24px] font-bold text-white leading-tight">{value}</p>
              </div>
            ))}
          </div>

          {/* Plan data */}
          <div className="rounded-2xl bg-[#161618] border border-[#28282C] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-4">Datos del plan</p>
            <div className="flex flex-col gap-3">
              {[
                { label: "Precio", value: `${plan.currency} ${plan.price.toLocaleString("es-AR")}` },
                { label: "Período", value: BILLING_LABELS[plan.billingPeriod] },
                { label: "Cadena", value: chain?.name ?? plan.chainId },
                { label: "Sede", value: branch?.name ?? "Todas las sedes" },
                { label: "Creado", value: plan.createdAt },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between border-b border-[#28282C] pb-3 last:border-0">
                  <span className="text-[12px] text-[#555570]">{label}</span>
                  <span className="text-[12px] font-medium text-white">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Benefits */}
          {plan.benefits && plan.benefits.length > 0 && (
            <div className="rounded-2xl bg-[#161618] border border-[#28282C] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-4">Beneficios</p>
              <div className="flex flex-wrap gap-2">
                {plan.benefits.map((b) => (
                  <span key={b} className="rounded-lg bg-[#9745F5]/10 px-3 py-1.5 text-[12px] text-[#9745F5] font-medium">
                    {b}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="lg:col-span-2">
            <InsightsSection
              title="Insights del plan"
              subtitle="Cobranza, adopción y oportunidades asociadas a esta membresía."
              insights={planInsights}
              maxItems={4}
            />
          </div>
        </div>
      )}

      {/* Socios */}
      {tab === "Socios" && (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-3">
            Socios activos con este plan ({planMembers.length})
          </p>
          {planMembers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Users className="h-10 w-10 text-[#3D3D40]" />
              <p className="text-[13px] text-[#555570]">Ningún socio activo con este plan.</p>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#28282C] overflow-hidden">
              {planMembers.map((m, idx) => (
                <button
                  key={m.id}
                  onClick={() => router.push(`/members/${m.id}`)}
                  className={cn(
                    "w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-[#1C1C1F] transition-colors",
                    idx !== 0 && "border-t border-[#202022]"
                  )}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#9745F5]/20 text-[11px] font-bold text-[#9745F5] shrink-0">
                    {m.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-white">{m.name}</p>
                    <p className="text-[11px] text-[#555570]">{m.email}</p>
                  </div>
                  <Badge variant="success">Activo</Badge>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Pagos */}
      {tab === "Pagos" && (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-3">
            Pagos asociados ({planPayments.length})
          </p>
          {planPayments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <CreditCard className="h-10 w-10 text-[#3D3D40]" />
              <p className="text-[13px] text-[#555570]">No hay pagos registrados para este plan.</p>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#28282C] overflow-hidden">
              {planPayments.map((p, idx) => (
                <div
                  key={p.id}
                  className={cn(
                    "flex items-center gap-3 px-5 py-4",
                    idx !== 0 && "border-t border-[#202022]"
                  )}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-white">{p.memberName}</p>
                    <p className="text-[11px] text-[#555570]">Vence: {p.dueDate}</p>
                  </div>
                  <p className="text-[13px] font-semibold text-white">
                    {p.currency ?? "ARS"} {p.amount.toLocaleString("es-AR")}
                  </p>
                  <Badge
                    variant={
                      p.status === "paid" ? "success"
                        : p.status === "overdue" ? "error"
                        : "warning"
                    }
                  >
                    {p.status === "paid" ? "Pagado" : p.status === "overdue" ? "Vencido" : "Pendiente"}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Configuración */}
      {tab === "Configuración" && (
        <div className="max-w-md">
          <div className="rounded-2xl bg-[#161618] border border-[#28282C] p-5 flex flex-col gap-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Estado del plan</p>
            <div className="flex gap-3">
              {(["active", "draft", "inactive"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => updatePlan(plan.id, { status: s })}
                  className={cn(
                    "flex-1 rounded-xl border py-2.5 text-[12px] font-semibold transition-all",
                    plan.status === s
                      ? "border-[#9745F5] bg-[#9745F5]/10 text-white"
                      : "border-[#303033] text-[#555570] hover:border-[#3D3D40]"
                  )}
                >
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#555570]">
              Los cambios de estado son inmediatos y se reflejan en nuevos pagos y asignaciones.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
