"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMembersStore } from "@/stores/members-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useCoachesStore } from "@/stores/coaches-store";
import { useRoutinesStore } from "@/stores/routines-store";
import { usePaymentsStore } from "@/stores/payments-store";
import { useToastStore } from "@/stores/toast-store";
import { Button } from "@/components/ui/button";
import { DotBadge, Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { PaymentPreviewDrawer } from "@/features/payments/payment-preview-drawer";
import { CreatePaymentModal } from "@/features/payments/create-payment-modal";
import { EditMemberModal } from "@/features/members/edit-member-modal";
import { useRoutineAssignmentsStore } from "@/stores/routine-assignments-store";
import { useMemberCoachAssignmentsStore } from "@/stores/member-coach-assignments-store";
import { useAuthStore } from "@/stores/auth-store";
import { InsightsSection } from "@/components/insights/insights-section";
import { InlineInsights } from "@/components/insights/inline-insight";
import { generateInsightsForContext } from "@/lib/insights/insights-engine";
import { useInsightsData } from "@/lib/insights/use-insights-data";
import { cn } from "@/lib/utils";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonDetailPage } from "@/components/loaders/skeleton";
import type { Payment } from "@/types";
import {
  ArrowLeft, Edit, Dumbbell, CreditCard, Calendar,
  Search, X, UserX, Users, Plus, ExternalLink, Clock,
  CheckCircle2, PauseCircle, Play, Trash2, Filter
} from "lucide-react";

const TABS = ["Overview", "Pagos", "Rutinas", "Entrenadores", "Configuración"] as const;
type Tab = typeof TABS[number];

const PLAN_VARIANT: Record<string, "secondary" | "primary" | "default"> = {
  VIP: "secondary", Premium: "primary", Standard: "default",
};

const GOAL_LABELS: Record<string, string> = {
  hypertrophy: "Hipertrofia", muscle_gain: "Ganar músculo",
  weight_loss: "Pérdida de peso", strength: "Fuerza",
  endurance: "Resistencia", mobility: "Movilidad",
  rehabilitation: "Rehabilitación", wellness: "Bienestar general",
  performance: "Rendimiento", maintenance: "Mantenimiento", other: "Otro",
};

const OBJECTIVE_LABELS: Record<string, string> = {
  strength: "Fuerza", hypertrophy: "Hipertrofia", cardio: "Cardio",
  mobility: "Movilidad", endurance: "Resistencia", general: "General",
};

const ROLE_LABEL_MAP: Record<string, string> = {
  primary: "Entrenador principal",
  secondary: "Entrenador secundario",
  routine_assignee: "Asignador de rutinas",
  class_coach: "Profesor de clase",
  nutrition: "Nutrición",
  other: "Otro",
};

const SOURCE_MAP: Record<string, string> = {
  manual: "Asignado manualmente",
  routine_assignment: "Via rutina",
  class_booking: "Via clase",
  system: "Sistema",
};

export default function MemberDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [tab, setTab] = useState<Tab>("Overview");

  // Rutinas tab state
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [routineSearch, setRoutineSearch] = useState("");
  const [filterObjective, setFilterObjective] = useState("");
  const [filterLevel, setFilterLevel] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  // Entrenadores tab state
  const [assignCoachOpen, setAssignCoachOpen] = useState(false);
  const [coachSearch, setCoachSearch] = useState("");
  const [selectedCoachId, setSelectedCoachId] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("primary");
  const [showAllCoaches, setShowAllCoaches] = useState(false);

  // Pagos tab state
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [paymentPreviewOpen, setPaymentPreviewOpen] = useState(false);
  const [createPaymentOpen, setCreatePaymentOpen] = useState(false);

  // Edit state
  const [memberEditOpen, setMemberEditOpen] = useState(false);

  const { members, updateMember } = useMembersStore();
  const { routines, assignToMember, updateRoutine } = useRoutinesStore();
  const branches = useBranchesStore((s) => s.branches);
  const coaches = useCoachesStore((s) => s.coaches);
  const allPayments = usePaymentsStore((s) => s.payments);
  const markPaymentAsPaid = usePaymentsStore((s) => s.markAsPaid);
  const deletePayment = usePaymentsStore((s) => s.deletePayment);
  const show = useToastStore((s) => s.show);

  const {
    assignments: routineAssignments,
    addAssignment: addRoutineAssignment,
    cancelAssignment,
    pauseAssignment,
    reactivateAssignment,
    completeAssignment,
    deleteAssignment: deleteRoutineAssignment,
  } = useRoutineAssignmentsStore();
  const {
    assignments: memberCoachAssignments,
    addAssignment: addCoachAssignment,
    removeAssignment: removeCoachAssignment,
  } = useMemberCoachAssignmentsStore();
  const user = useAuthStore((s) => s.user);
  const insightsData = useInsightsData();
  const { isLoading } = useSectionLoading("memberDetail");

  const member = members.find((m) => m.id === id);

  if (isLoading) return <SkeletonDetailPage />;

  if (!member) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-[#555570]">Socio no encontrado.</p>
        <Button variant="outline" onClick={() => router.back()}>Volver</Button>
      </div>
    );
  }

  const branchName = branches.find((b) => b.id === member.branchId)?.name ?? "—";
  const coachName = coaches.find((c) => c.id === member.coachId)?.name ?? "Sin asignar";
  const memberPayments = allPayments.filter((p) => p.memberId === member.id);
  const activeRoutineObj = member.routineId ? routines.find((r) => r.id === member.routineId) : null;

  const memberInsights = user
    ? generateInsightsForContext({ currentUser: user, contextType: "member", entityId: id, data: insightsData })
    : [];
  const tabInsights = user && tab !== "Overview"
    ? generateInsightsForContext({ currentUser: user, contextType: "member", entityId: id, activeTab: tab, data: insightsData })
    : [];

  // Routine assignments for this member
  const memberRutinas = routineAssignments.filter((a) => a.memberId === member.id);
  const activeRutinas = memberRutinas.filter((a) => a.status === "active");
  const scheduledRutinas = memberRutinas.filter((a) => a.status === "scheduled");
  const pausedRutinas = memberRutinas.filter((a) => a.status === "paused");
  const pastRutinas = memberRutinas.filter((a) => a.status === "completed" || a.status === "cancelled");

  // Coach assignments for this member
  const memberCoaches = memberCoachAssignments.filter((a) => a.memberId === member.id && a.status === "active");

  // Routine search/filter
  const filteredRoutines = routines.filter((r) => {
    if (routineSearch) {
      const q = routineSearch.toLowerCase();
      if (!r.name.toLowerCase().includes(q) && !OBJECTIVE_LABELS[r.objective]?.toLowerCase().includes(q)) return false;
    }
    if (filterObjective && r.objective !== filterObjective) return false;
    if (filterLevel && r.level !== filterLevel) return false;
    if (filterStatus && r.status !== filterStatus) return false;
    return true;
  });
  const hasActiveFilters = !!(routineSearch || filterObjective || filterLevel || filterStatus);

  const clearFilters = () => {
    setRoutineSearch(""); setFilterObjective(""); setFilterLevel(""); setFilterStatus("");
  };

  const handleAssignRoutine = (routineId: string) => {
    if (member.routineId && member.routineId !== routineId) {
      updateRoutine(member.routineId, { memberId: undefined });
    }
    updateMember(member.id, { routineId });
    assignToMember(routineId, member.id);
    addRoutineAssignment({ routineId, memberId: member.id, status: "active" });
    show("Rutina asignada correctamente", "success");
    setAssignModalOpen(false);
    clearFilters();
  };

  const handleAssignCoach = () => {
    if (!selectedCoachId) return;
    const coach = coaches.find((c) => c.id === selectedCoachId);
    if (!coach) return;
    const alreadyAssigned = memberCoaches.some((a) => a.coachId === selectedCoachId);
    if (alreadyAssigned) {
      show(`${coach.name} ya está asignado a este socio`, "warning");
      return;
    }
    addCoachAssignment({
      memberId: member.id,
      coachId: selectedCoachId,
      role: selectedRole as "primary" | "secondary" | "routine_assignee" | "class_coach" | "nutrition" | "other",
      source: "manual",
      status: "active",
    });
    if (selectedRole === "primary") {
      updateMember(member.id, { coachId: selectedCoachId });
    }
    show(`${coach.name} asignado como ${ROLE_LABEL_MAP[selectedRole] ?? selectedRole}`, "success");
    setAssignCoachOpen(false);
    setSelectedCoachId("");
    setSelectedRole("primary");
    setCoachSearch("");
    setShowAllCoaches(false);
  };

  // Coaches for assign modal: filter by branch, then optionally all
  const myCoachId = user?.scope.type === "coach" ? user.scope.coachId : null;
  const sortByRecommended = <T extends { id: string }>(list: T[]) =>
    myCoachId ? [...list].sort((a, b) => (a.id === myCoachId ? -1 : b.id === myCoachId ? 1 : 0)) : list;
  const branchCoaches = sortByRecommended(coaches.filter((c) => c.branchId === member.branchId && c.status === "active"));
  const allActiveCoaches = sortByRecommended(coaches.filter((c) => c.status === "active"));
  const coachPool = showAllCoaches ? allActiveCoaches : branchCoaches;
  const filteredCoaches = coachPool.filter((c) => {
    if (!coachSearch) return true;
    const q = coachSearch.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.specialty.toLowerCase().includes(q);
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button onClick={() => router.back()}
          className="mt-1 flex h-8 w-8 items-center justify-center rounded-lg border border-[#303033] text-[#555570] hover:text-white transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex flex-1 items-center gap-4">
          <Avatar name={member.name} size="lg" />
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="font-[var(--font-bebas)] text-4xl tracking-wide text-white leading-none">{member.name}</h1>
              <DotBadge status={member.status} />
            </div>
            <p className="text-[13px] text-[#6B6B8A] mt-1">{member.email}</p>
            <div className="mt-2 flex gap-2">
              <Badge variant={PLAN_VARIANT[member.membershipType] ?? "default"}>{member.membershipType}</Badge>
            </div>
          </div>
          <Button variant="primary" size="sm" onClick={() => setMemberEditOpen(true)}>
            <Edit className="h-3.5 w-3.5" />
            Editar
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0.5 border-b border-[#28282C]">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={cn(
              "px-4 py-2.5 text-[12px] font-semibold transition-colors border-b-2 -mb-px",
              tab === t ? "border-[#9745F5] text-white" : "border-transparent text-[#555570] hover:text-[#8888AA]"
            )}>
            {t}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === "Overview" && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: "Plan", value: member.membershipType, color: "text-[#9745F5]" },
              { label: "Sede", value: branchName, color: "text-[#44C8F5]" },
              { label: "Coach", value: coachName, color: "text-white" },
              { label: "Último check-in", value: member.lastVisit ?? "—", color: "text-green-400" },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl bg-[#161618] p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-3">{kpi.label}</p>
                <p className={cn("font-[var(--font-bebas)] text-2xl leading-none", kpi.color)}>{kpi.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#161618] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-4">Datos personales</p>
              {[
                { label: "Teléfono", value: member.phone },
                { label: "Sede", value: branchName },
                { label: "Entrenador", value: coachName },
                { label: "Ingreso", value: member.joinedAt },
                member.birthDate ? { label: "Fecha de nacimiento", value: member.birthDate } : null,
                member.gender ? { label: "Género", value: member.gender } : null,
                member.fitnessGoal ? { label: "Objetivo", value: GOAL_LABELS[member.fitnessGoal] ?? member.fitnessGoal } : null,
              ].filter(Boolean).map((f) => (
                <div key={f!.label} className="flex justify-between border-b border-[#28282C] py-2.5 last:border-0">
                  <span className="text-[12px] text-[#555570]">{f!.label}</span>
                  <span className="text-[12px] font-medium text-white">{f!.value}</span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-[#161618] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-4">Actividad reciente</p>
              <div className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-4 py-3 mb-2">
                <Calendar className="h-4 w-4 text-[#44C8F5] shrink-0" />
                <div>
                  <p className="text-[12px] font-semibold text-white">Último check-in</p>
                  <p className="text-[11px] text-[#555570]">{member.lastVisit ?? "Sin visitas registradas"}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-4 py-3 mb-2">
                <CreditCard className="h-4 w-4 text-[#9745F5] shrink-0" />
                <div>
                  <p className="text-[12px] font-semibold text-white">{memberPayments.length} pagos registrados</p>
                  <p className="text-[11px] text-[#555570]">
                    {memberPayments.filter((p) => p.status === "paid").length} pagados ·{" "}
                    {memberPayments.filter((p) => p.status === "pending" || p.status === "overdue").length} pendientes
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-4 py-3">
                <Dumbbell className="h-4 w-4 text-green-400 shrink-0" />
                <div>
                  <p className="text-[12px] font-semibold text-white">
                    {activeRoutineObj ? activeRoutineObj.name : "Sin rutina asignada"}
                  </p>
                  <p className="text-[11px] text-[#555570]">
                    {activeRoutineObj ? `${activeRoutineObj.days.length} días · ${activeRoutineObj.weeksDuration} sem` : "Asigná una rutina"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <InsightsSection
            title="Sugerencias para este socio"
            subtitle="Acciones sugeridas según su actividad reciente."
            insights={memberInsights}
            maxItems={4}
          />
        </div>
      )}

      {/* Pagos */}
      {tab === "Pagos" && (
        <div className="flex flex-col gap-4">
          <InlineInsights insights={tabInsights} />
          <div className="rounded-2xl bg-[#161618] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#202022] px-5 py-4">
              <p className="text-[12px] text-[#555570]">{memberPayments.length} pagos registrados</p>
              <Button size="sm" variant="outline" onClick={() => setCreatePaymentOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                Registrar pago
              </Button>
            </div>
            {memberPayments.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-[13px] text-[#555570]">Sin pagos registrados.</p>
              </div>
            ) : memberPayments.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between px-5 py-4 border-b border-[#202022] last:border-0 hover:bg-[#1C1C1F] cursor-pointer transition-colors"
                onClick={() => { setSelectedPayment(p); setPaymentPreviewOpen(true); }}
              >
                <div>
                  <p className="text-[13px] font-semibold text-white">{p.membershipType}</p>
                  <p className="text-[11px] text-[#555570]">Vence: {p.dueDate}</p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-[14px] font-bold text-white">${p.amount.toLocaleString("es-AR")}</p>
                  <DotBadge status={p.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rutinas */}
      {tab === "Rutinas" && (
        <div className="flex flex-col gap-5">
          <InlineInsights insights={tabInsights} />
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">
              Rutinas asignadas ({memberRutinas.length})
            </p>
            <Button variant="secondary" size="sm" onClick={() => setAssignModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Asignar rutina
            </Button>
          </div>

          {/* Active */}
          {activeRutinas.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-green-400 flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3" /> Activas
              </p>
              {activeRutinas.map((assignment) => {
                const r = routines.find((x) => x.id === assignment.routineId);
                const assignedBy = coaches.find((c) => c.id === assignment.assignedByCoachId);
                if (!r) return null;
                return (
                  <div key={assignment.id} className="rounded-xl bg-[#161618] border border-[#28282C] p-4 flex flex-col gap-3">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#9745F5]/10">
                        <Dumbbell className="h-4 w-4 text-[#9745F5]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-white">{r.name}</p>
                        <p className="text-[11px] text-[#555570]">
                          {OBJECTIVE_LABELS[r.objective] ?? r.objective} · {r.days.length} días · {r.weeksDuration} sem
                        </p>
                        {assignedBy && <p className="text-[10px] text-[#3D3D40] mt-0.5">Asignado por {assignedBy.name}</p>}
                        {assignment.startDate && (
                          <p className="text-[10px] text-[#3D3D40]">
                            Inicio: {assignment.startDate}{assignment.endDate ? ` · Fin: ${assignment.endDate}` : ""}
                          </p>
                        )}
                      </div>
                      <Badge variant="success">Activa</Badge>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <Button variant="ghost" size="sm" onClick={() => router.push(`/routines/${r.id}`)}>
                        <ExternalLink className="h-3 w-3" />
                        Ver rutina
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => {
                        pauseAssignment(assignment.id);
                        show("Rutina pausada", "success");
                      }}>
                        <PauseCircle className="h-3 w-3" />
                        Pausar
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => {
                        completeAssignment(assignment.id);
                        show("Rutina finalizada", "success");
                      }}>
                        <CheckCircle2 className="h-3 w-3" />
                        Finalizar
                      </Button>
                      <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300" onClick={() => {
                        cancelAssignment(assignment.id);
                        show("Asignación cancelada", "success");
                      }}>
                        <UserX className="h-3 w-3" />
                        Cancelar
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Scheduled */}
          {scheduledRutinas.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-amber-400 flex items-center gap-1.5">
                <Clock className="h-3 w-3" /> Programadas
              </p>
              {scheduledRutinas.map((assignment) => {
                const r = routines.find((x) => x.id === assignment.routineId);
                if (!r) return null;
                return (
                  <div key={assignment.id} className="rounded-xl bg-[#161618] border border-amber-500/20 p-4 flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10">
                      <Dumbbell className="h-4 w-4 text-amber-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-white">{r.name}</p>
                      <p className="text-[11px] text-[#555570]">{r.days.length} días · inicia {assignment.startDate ?? "—"}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge variant="warning">Programada</Badge>
                      <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300" onClick={() => {
                        cancelAssignment(assignment.id);
                        show("Asignación cancelada", "success");
                      }}>
                        <X className="h-3 w-3" />
                        Cancelar
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Paused */}
          {pausedRutinas.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#44C8F5] flex items-center gap-1.5">
                <PauseCircle className="h-3 w-3" /> Pausadas
              </p>
              {pausedRutinas.map((assignment) => {
                const r = routines.find((x) => x.id === assignment.routineId);
                if (!r) return null;
                return (
                  <div key={assignment.id} className="rounded-xl bg-[#161618] border border-[#44C8F5]/20 p-4 flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#44C8F5]/10">
                      <Dumbbell className="h-4 w-4 text-[#44C8F5]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-white">{r.name}</p>
                      <p className="text-[11px] text-[#555570]">{OBJECTIVE_LABELS[r.objective] ?? r.objective} · {r.days.length} días</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge variant="default">Pausada</Badge>
                      <Button variant="ghost" size="sm" onClick={() => {
                        reactivateAssignment(assignment.id);
                        show("Rutina reactivada", "success");
                      }}>
                        <Play className="h-3 w-3" />
                        Reactivar
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* History */}
          {pastRutinas.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#555570] flex items-center gap-1.5">
                <Clock className="h-3 w-3" /> Historial
              </p>
              {pastRutinas.map((assignment) => {
                const r = routines.find((x) => x.id === assignment.routineId);
                if (!r) return null;
                const statusLabel: Record<string, string> = { completed: "Finalizada", cancelled: "Cancelada" };
                return (
                  <div key={assignment.id} className="rounded-xl bg-[#161618] border border-[#28282C] px-4 py-3 flex items-center gap-3 opacity-60">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1C1C1F]">
                      <Dumbbell className="h-3.5 w-3.5 text-[#3D3D40]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-medium text-white">{r.name}</p>
                      <p className="text-[10px] text-[#555570]">{statusLabel[assignment.status] ?? assignment.status}</p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300 opacity-100" onClick={() => {
                      deleteRoutineAssignment(assignment.id);
                      show("Registro eliminado del historial", "success");
                    }}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}

          {memberRutinas.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-[#161618] py-16 gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#9745F5]/10">
                <Dumbbell className="h-5 w-5 text-[#9745F5]" />
              </div>
              <p className="text-[13px] text-[#555570]">Sin rutinas asignadas.</p>
              <Button variant="secondary" size="sm" onClick={() => setAssignModalOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                Asignar primera rutina
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Entrenadores */}
      {tab === "Entrenadores" && (
        <div className="flex flex-col gap-5">
          <InlineInsights insights={tabInsights} />
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">
              Entrenadores asignados ({memberCoaches.length})
            </p>
            <Button variant="secondary" size="sm" onClick={() => setAssignCoachOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Asignar entrenador
            </Button>
          </div>

          {memberCoaches.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-[#161618] py-16 gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#44C8F5]/10">
                <Users className="h-5 w-5 text-[#44C8F5]" />
              </div>
              <p className="text-[13px] text-[#555570]">Sin entrenadores asignados.</p>
              <Button variant="secondary" size="sm" onClick={() => setAssignCoachOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                Asignar entrenador
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {memberCoaches.map((assignment) => {
                const coach = coaches.find((c) => c.id === assignment.coachId);
                if (!coach) return null;
                return (
                  <div key={assignment.id} className="rounded-xl bg-[#161618] border border-[#28282C] p-4 flex items-start gap-3">
                    <Avatar name={coach.name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-white">{coach.name}</p>
                      <p className="text-[11px] text-[#555570]">{ROLE_LABEL_MAP[assignment.role] ?? assignment.role}</p>
                      <p className="text-[10px] text-[#3D3D40] mt-0.5">{SOURCE_MAP[assignment.source] ?? assignment.source}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => router.push(`/coaches/${coach.id}`)}>
                        <ExternalLink className="h-3 w-3" />
                        Ver perfil
                      </Button>
                      <Button variant="ghost" size="sm"
                        className="text-red-400 hover:text-red-300"
                        onClick={() => { removeCoachAssignment(assignment.id); show(`${coach.name} desvinculado`, "success"); }}
                      >
                        <UserX className="h-3 w-3" />
                        Quitar
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Configuración */}
      {tab === "Configuración" && (
        <div className="max-w-lg rounded-2xl bg-[#161618] p-6 flex flex-col gap-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Datos de cuenta</p>
          {[
            { label: "Nombre", value: member.name },
            { label: "Email", value: member.email },
            { label: "Plan", value: member.membershipType },
            { label: "Estado", value: member.status },
            { label: "Ingreso", value: member.joinedAt },
          ].map((f) => (
            <div key={f.label} className="flex justify-between border-b border-[#28282C] pb-3 last:border-0">
              <span className="text-[12px] text-[#555570]">{f.label}</span>
              <span className="text-[12px] font-medium text-white capitalize">{f.value}</span>
            </div>
          ))}
          <Button variant="primary" size="sm" className="self-start mt-2" onClick={() => setMemberEditOpen(true)}>
            <Edit className="h-3.5 w-3.5" />
            Editar socio
          </Button>
        </div>
      )}

      {/* ── Modals ───────────────────────────────────────────────────────── */}

      {/* Payment Preview Drawer */}
      <PaymentPreviewDrawer
        payment={selectedPayment}
        open={paymentPreviewOpen}
        onClose={() => setPaymentPreviewOpen(false)}
        onEdit={(payment) => {
          markPaymentAsPaid(payment.id);
          setPaymentPreviewOpen(false);
          show("Pago marcado como pagado", "success");
        }}
        onDelete={(payment) => {
          deletePayment(payment.id);
          setPaymentPreviewOpen(false);
          show("Pago eliminado", "success");
        }}
      />
      <CreatePaymentModal
        open={createPaymentOpen}
        onClose={() => setCreatePaymentOpen(false)}
        defaultMemberId={member.id}
      />

      {/* Edit Member Modal */}
      <EditMemberModal
        member={member}
        open={memberEditOpen}
        onClose={() => setMemberEditOpen(false)}
      />

      {/* ── Assign Routine Modal ────────────────────────────────────────── */}
      {assignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => { setAssignModalOpen(false); clearFilters(); }}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="relative w-full max-w-md rounded-2xl bg-[#161618] border border-[#28282C] flex flex-col overflow-hidden"
            style={{ maxHeight: "85vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#28282C]">
              <div>
                <p className="text-[13px] font-bold text-white">Asignar rutina</p>
                <p className="text-[11px] text-[#555570]">{member.name} · {routines.length} rutinas disponibles</p>
              </div>
              <button onClick={() => { setAssignModalOpen(false); clearFilters(); }} className="text-[#555570] hover:text-white transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-4 py-3 border-b border-[#28282C] flex flex-col gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#3D3D40]" />
                <input
                  value={routineSearch}
                  onChange={(e) => setRoutineSearch(e.target.value)}
                  placeholder="Buscar rutina..."
                  className="h-9 w-full rounded-xl border border-[#303033] bg-[#1C1C1F] pl-9 pr-3 text-[12px] text-white placeholder:text-[#3D3D40] focus:outline-none focus:border-[#9745F5]/50"
                  autoFocus
                />
              </div>
              <div className="flex gap-2">
                <select value={filterObjective} onChange={(e) => setFilterObjective(e.target.value)}
                  className="flex-1 h-8 rounded-lg border border-[#303033] bg-[#1C1C1F] px-2 text-[11px] text-[#8888AA] focus:outline-none">
                  <option value="">Objetivo</option>
                  {Object.entries(OBJECTIVE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <select value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)}
                  className="flex-1 h-8 rounded-lg border border-[#303033] bg-[#1C1C1F] px-2 text-[11px] text-[#8888AA] focus:outline-none">
                  <option value="">Nivel</option>
                  <option value="beginner">Inicial</option>
                  <option value="intermediate">Intermedio</option>
                  <option value="advanced">Avanzado</option>
                </select>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
                  className="flex-1 h-8 rounded-lg border border-[#303033] bg-[#1C1C1F] px-2 text-[11px] text-[#8888AA] focus:outline-none">
                  <option value="">Estado</option>
                  <option value="active">Activa</option>
                  <option value="draft">Borrador</option>
                </select>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {filteredRoutines.length === 0 ? (
                <div className="py-10 text-center flex flex-col items-center gap-3">
                  <p className="text-[12px] text-[#555570]">Sin rutinas que coincidan.</p>
                  {hasActiveFilters && (
                    <button onClick={clearFilters} className="text-[11px] text-[#9745F5] hover:underline">Limpiar filtros</button>
                  )}
                </div>
              ) : filteredRoutines.map((r) => {
                const isAssigned = memberRutinas.some((a) => a.routineId === r.id && a.status === "active");
                const routineCoach = coaches.find((c) => c.id === r.coachId)?.name ?? "—";
                return (
                  <button
                    key={r.id}
                    onClick={() => handleAssignRoutine(r.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-5 py-3.5 border-b border-[#202022] last:border-0 text-left transition-colors",
                      isAssigned ? "bg-[#9745F5]/10 cursor-default" : "hover:bg-[#1C1C1F] cursor-pointer"
                    )}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#9745F5]/10">
                      <Dumbbell className="h-4 w-4 text-[#9745F5]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-white truncate">{r.name}</p>
                      <p className="text-[11px] text-[#555570]">
                        {OBJECTIVE_LABELS[r.objective] ?? r.objective} · {r.days.length} días · {routineCoach}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={r.status === "active" ? "success" : "warning"}>
                        {r.status === "active" ? "Activa" : "Borrador"}
                      </Badge>
                      {isAssigned && <span className="text-[10px] text-[#9745F5] font-semibold">Ya asignada</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── Assign Coach Modal ──────────────────────────────────────────── */}
      {assignCoachOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => { setAssignCoachOpen(false); setSelectedCoachId(""); setCoachSearch(""); setShowAllCoaches(false); }}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="relative w-full max-w-md rounded-2xl bg-[#161618] border border-[#28282C] flex flex-col overflow-hidden"
            style={{ maxHeight: "85vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#28282C]">
              <div>
                <p className="text-[13px] font-bold text-white">Asignar entrenador</p>
                <p className="text-[11px] text-[#555570]">{member.name} · {branchName}</p>
              </div>
              <button onClick={() => { setAssignCoachOpen(false); setSelectedCoachId(""); setCoachSearch(""); setShowAllCoaches(false); }}
                className="text-[#555570] hover:text-white transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-4 py-3 border-b border-[#28282C] flex flex-col gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#3D3D40]" />
                <input
                  value={coachSearch}
                  onChange={(e) => setCoachSearch(e.target.value)}
                  placeholder="Buscar por nombre o especialidad..."
                  className="h-9 w-full rounded-xl border border-[#303033] bg-[#1C1C1F] pl-9 pr-3 text-[12px] text-white placeholder:text-[#3D3D40] focus:outline-none focus:border-[#44C8F5]/50"
                  autoFocus
                />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-[11px] text-[#555570]">
                  {showAllCoaches ? `${filteredCoaches.length} entrenadores (todos)` : `${filteredCoaches.length} en ${branchName}`}
                </p>
                <button
                  onClick={() => setShowAllCoaches((v) => !v)}
                  className="flex items-center gap-1 text-[11px] text-[#9745F5] hover:underline"
                >
                  <Filter className="h-3 w-3" />
                  {showAllCoaches ? "Ver solo esta sede" : "Ver todos"}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {filteredCoaches.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-[12px] text-[#555570]">Sin entrenadores disponibles.</p>
                  {!showAllCoaches && (
                    <button onClick={() => setShowAllCoaches(true)} className="mt-2 text-[11px] text-[#9745F5] hover:underline">
                      Ver entrenadores de otras sedes
                    </button>
                  )}
                </div>
              ) : filteredCoaches.map((c) => {
                const isSelected = selectedCoachId === c.id;
                const alreadyAssigned = memberCoaches.some((a) => a.coachId === c.id);
                return (
                  <button
                    key={c.id}
                    disabled={alreadyAssigned}
                    onClick={() => setSelectedCoachId(isSelected ? "" : c.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-5 py-3.5 border-b border-[#202022] last:border-0 text-left transition-colors",
                      alreadyAssigned ? "opacity-40 cursor-not-allowed" :
                      isSelected ? "bg-[#44C8F5]/10" : "hover:bg-[#1C1C1F] cursor-pointer"
                    )}
                  >
                    <Avatar name={c.name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-white truncate">{c.name}</p>
                      <p className="text-[11px] text-[#555570]">{c.specialty} · {c.membersCount} alumnos</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {c.id === myCoachId && !alreadyAssigned && (
                        <span className="rounded-full bg-[#9745F5]/15 px-2 py-0.5 text-[10px] font-semibold text-[#9745F5]">
                          Recomendado
                        </span>
                      )}
                      {alreadyAssigned && <span className="text-[10px] text-[#555570]">Ya asignado</span>}
                      {isSelected && !alreadyAssigned && (
                        <div className="h-4 w-4 rounded-full bg-[#44C8F5] flex items-center justify-center">
                          <CheckCircle2 className="h-3 w-3 text-black" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedCoachId && (
              <div className="px-4 py-4 border-t border-[#28282C] flex flex-col gap-3">
                <div>
                  <p className="text-[11px] font-semibold text-[#8888AA] mb-2">Rol del entrenador</p>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full h-9 rounded-xl border border-[#303033] bg-[#1C1C1F] px-3 text-[12px] text-white focus:outline-none focus:border-[#44C8F5]/50"
                  >
                    {Object.entries(ROLE_LABEL_MAP).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <Button variant="primary" size="sm" className="w-full" onClick={handleAssignCoach}>
                  Confirmar asignación
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
