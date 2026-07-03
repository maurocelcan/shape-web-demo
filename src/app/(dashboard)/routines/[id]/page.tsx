"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useRoutinesStore } from "@/stores/routines-store";
import { useCoachesStore } from "@/stores/coaches-store";
import { useMembersStore } from "@/stores/members-store";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { InsightsSection } from "@/components/insights/insights-section";
import { generateInsightsForContext } from "@/lib/insights/insights-engine";
import { useInsightsData } from "@/lib/insights/use-insights-data";
import { CreateRoutineWizard } from "@/features/routines/create-routine-wizard";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonDetailPage } from "@/components/loaders/skeleton";
import { cn } from "@/lib/utils";
import { ArrowLeft, Edit, Dumbbell, ChevronDown, ChevronRight } from "lucide-react";
import type { RoutineDay } from "@/types";

const TABS = ["Overview", "Programa", "Configuración"] as const;
type Tab = typeof TABS[number];

const OBJECTIVE_LABELS: Record<string, string> = {
  strength: "Fuerza", hypertrophy: "Hipertrofia", cardio: "Cardio",
  mobility: "Movilidad", endurance: "Resistencia", general: "General",
};

const LEVEL_LABELS: Record<string, string> = {
  beginner: "Inicial", intermediate: "Intermedio", advanced: "Avanzado",
};

const STATUS_VARIANT: Record<string, "success" | "warning" | "muted"> = {
  active: "success", draft: "warning", archived: "muted",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Activa", draft: "Borrador", archived: "Archivada",
};

function DayAccordion({ day }: { day: RoutineDay }) {
  const [open, setOpen] = useState(false);
  const totalSets = day.exercises.reduce((acc, e) => acc + e.sets, 0);
  return (
    <div className="rounded-xl bg-[#1C1C1F] overflow-hidden">
      <button className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-[#1A1A1D] transition-colors"
        onClick={() => setOpen((o) => !o)}>
        <div className="flex items-center gap-2.5">
          {open ? <ChevronDown className="h-3.5 w-3.5 text-[#555570]" /> : <ChevronRight className="h-3.5 w-3.5 text-[#555570]" />}
          <p className="text-[12px] font-semibold text-white">{day.name}</p>
        </div>
        <span className="text-[11px] text-[#555570]">{day.exercises.length} ejercicios · {totalSets} series</span>
      </button>
      {open && (
        <div className="border-t border-[#202022] px-4 pb-3">
          {day.exercises.map((ex, i) => (
            <div key={ex.id} className={cn("flex items-start gap-3 py-2.5", i > 0 && "border-t border-[#202022]")}>
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#9745F5]/15 text-[10px] font-bold text-[#9745F5]">
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-semibold text-white truncate">{ex.name}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-[10px] text-[#555570]">{ex.sets} series × {ex.reps}</span>
                  <span className="text-[10px] text-[#555570]">Desc: {ex.rest}s</span>
                  {ex.weight && <span className="text-[10px] text-[#44C8F5]">{ex.weight}</span>}
                </div>
                {ex.notes && <p className="text-[10px] text-[#3D3D40] mt-0.5 italic">{ex.notes}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function RoutineDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [tab, setTab] = useState<Tab>("Overview");
  const [editOpen, setEditOpen] = useState(false);

  const routine = useRoutinesStore((s) => s.routines.find((r) => r.id === id));
  const coaches = useCoachesStore((s) => s.coaches);
  const members = useMembersStore((s) => s.members);
  const user = useAuthStore((s) => s.user);
  const insightsData = useInsightsData();
  const { isLoading } = useSectionLoading("routineDetail");

  if (isLoading) return <SkeletonDetailPage />;

  if (!routine) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-[#555570]">Rutina no encontrada.</p>
        <Button variant="outline" onClick={() => router.back()}>Volver</Button>
      </div>
    );
  }

  const coachName = coaches.find((c) => c.id === routine.coachId)?.name ?? "—";
  const assignedMember = routine.memberId ? members.find((m) => m.id === routine.memberId) : null;
  const totalExercises = routine.days.reduce((acc, d) => acc + d.exercises.length, 0);
  const routineInsights = user
    ? generateInsightsForContext({ currentUser: user, contextType: "routine", entityId: id, data: insightsData })
    : [];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button onClick={() => router.back()}
          className="mt-1 flex h-8 w-8 items-center justify-center rounded-lg border border-[#303033] text-[#555570] hover:text-white transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex flex-1 items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#9745F5]/10">
            <Dumbbell className="h-6 w-6 text-[#9745F5]" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="font-[var(--font-bebas)] text-4xl tracking-wide text-white leading-none">{routine.name}</h1>
              <Badge variant={STATUS_VARIANT[routine.status] ?? "default"}>{STATUS_LABELS[routine.status] ?? routine.status}</Badge>
            </div>
            <p className="text-[13px] text-[#6B6B8A] mt-1">{OBJECTIVE_LABELS[routine.objective] ?? routine.objective} · {coachName}</p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setEditOpen(true)}>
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
              { label: "Días", value: routine.days.length, color: "text-[#44C8F5]" },
              { label: "Ejercicios", value: totalExercises, color: "text-[#9745F5]" },
              { label: "Duración", value: `${routine.weeksDuration} sem`, color: "text-white" },
              { label: "Nivel", value: LEVEL_LABELS[routine.level] ?? routine.level, color: "text-green-400" },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl bg-[#161618] p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-3">{kpi.label}</p>
                <p className={cn("font-[var(--font-bebas)] text-2xl leading-none", kpi.color)}>{kpi.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#161618] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-4">Detalles</p>
              {[
                { label: "Entrenador", value: coachName },
                { label: "Duración", value: `${routine.weeksDuration} semanas` },
                { label: "Días por semana", value: routine.daysPerWeek },
                { label: "Objetivo", value: OBJECTIVE_LABELS[routine.objective] ?? routine.objective },
                { label: "Actualizado", value: routine.updatedAt },
              ].map((f) => (
                <div key={f.label} className="flex justify-between border-b border-[#28282C] py-2.5 last:border-0">
                  <span className="text-[12px] text-[#555570]">{f.label}</span>
                  <span className="text-[12px] font-medium text-white">{f.value}</span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-[#161618] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-4">Asignación</p>
              {assignedMember ? (
                <div className="flex items-center gap-3 rounded-xl bg-[#1C1C1F] px-4 py-3 cursor-pointer hover:bg-[#1A1A1D]"
                  onClick={() => router.push(`/members/${assignedMember.id}`)}>
                  <Avatar name={assignedMember.name} size="sm" />
                  <div>
                    <p className="text-[12px] font-semibold text-white">{assignedMember.name}</p>
                    <p className="text-[10px] text-[#555570]">{assignedMember.membershipType}</p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-[#1C1C1F] px-4 py-4 text-center">
                  <p className="text-[12px] text-[#555570]">Sin socio asignado</p>
                  <Button size="sm" variant="outline" className="mt-3" onClick={() => router.push("/members")}>
                    Ver socios
                  </Button>
                </div>
              )}
              {routine.description && (
                <div className="mt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-2">Descripción</p>
                  <p className="text-[12px] text-[#8888AA] leading-relaxed">{routine.description}</p>
                </div>
              )}
            </div>
          </div>

          <InsightsSection
            title="Insights de la rutina"
            subtitle="Asignaciones y oportunidades de uso de esta rutina."
            insights={routineInsights}
            maxItems={4}
          />
        </div>
      )}

      {/* Programa */}
      {tab === "Programa" && (
        <div className="flex flex-col gap-3">
          {routine.days.length === 0 ? (
            <div className="rounded-2xl bg-[#161618] py-16 text-center">
              <p className="text-[13px] text-[#555570]">Sin días configurados.</p>
            </div>
          ) : routine.days
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((day) => <DayAccordion key={day.id} day={day} />)}
        </div>
      )}

      {/* Configuración */}
      {tab === "Configuración" && (
        <div className="max-w-lg rounded-2xl bg-[#161618] p-6 flex flex-col gap-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Datos de la rutina</p>
          {[
            { label: "Nombre", value: routine.name },
            { label: "Objetivo", value: OBJECTIVE_LABELS[routine.objective] ?? routine.objective },
            { label: "Nivel", value: LEVEL_LABELS[routine.level] ?? routine.level },
            { label: "Estado", value: STATUS_LABELS[routine.status] ?? routine.status },
            { label: "Duración", value: `${routine.weeksDuration} semanas` },
          ].map((f) => (
            <div key={f.label} className="flex justify-between border-b border-[#28282C] pb-3 last:border-0">
              <span className="text-[12px] text-[#555570]">{f.label}</span>
              <span className="text-[12px] font-medium text-white capitalize">{f.value}</span>
            </div>
          ))}
          <Button variant="primary" size="sm" className="self-start mt-2" onClick={() => setEditOpen(true)}>
            <Edit className="h-3.5 w-3.5" />
            Editar rutina
          </Button>
        </div>
      )}

      <CreateRoutineWizard
        open={editOpen}
        onClose={() => setEditOpen(false)}
        mode="edit"
        initialData={routine}
      />
    </div>
  );
}
