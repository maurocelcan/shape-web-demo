"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useClassesStore } from "@/stores/classes-store";
import { useCoachesStore } from "@/stores/coaches-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { DotBadge } from "@/components/ui/badge";
import { InsightsSection } from "@/components/insights/insights-section";
import { generateInsightsForContext } from "@/lib/insights/insights-engine";
import { useInsightsData } from "@/lib/insights/use-insights-data";
import { CreateClassWizard } from "@/features/classes/create-class-wizard";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonDetailPage } from "@/components/loaders/skeleton";
import { cn } from "@/lib/utils";
import { ArrowLeft, Clock, Users, Edit, Calendar } from "lucide-react";

const CLASS_TYPE_LABELS: Record<string, string> = {
  functional: "Funcional", spinning: "Spinning", musculacion: "Musculación",
  yoga: "Yoga", pilates: "Pilates", boxeo: "Boxeo", hiit: "HIIT", crossfit: "CrossFit", otro: "Otro",
};

const LEVEL_LABELS: Record<string, string> = {
  beginner: "Inicial", intermediate: "Intermedio", advanced: "Avanzado",
};

export default function ClassDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [editOpen, setEditOpen] = useState(false);

  const gymClass = useClassesStore((s) => s.classes.find((c) => c.id === id));
  const coaches = useCoachesStore((s) => s.coaches);
  const branches = useBranchesStore((s) => s.branches);
  const user = useAuthStore((s) => s.user);
  const insightsData = useInsightsData();
  const { isLoading } = useSectionLoading("classDetail");

  if (isLoading) return <SkeletonDetailPage />;

  if (!gymClass) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-[#555570]">Clase no encontrada.</p>
        <Button variant="outline" onClick={() => router.back()}>Volver</Button>
      </div>
    );
  }

  const coachName = coaches.find((c) => c.id === gymClass.coachId)?.name ?? "—";
  const branchName = branches.find((b) => b.id === gymClass.branchId)?.name ?? "—";
  const pct = Math.round((gymClass.enrolled / gymClass.capacity) * 100);
  const scheduledDate = new Date(gymClass.scheduledAt);
  const classInsights = user
    ? generateInsightsForContext({ currentUser: user, contextType: "class", entityId: id, data: insightsData })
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
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#44C8F5]/10">
            <Calendar className="h-6 w-6 text-[#44C8F5]" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="font-[var(--font-bebas)] text-4xl tracking-wide text-white leading-none">{gymClass.name}</h1>
              <DotBadge status={gymClass.status} />
            </div>
            <p className="text-[13px] text-[#6B6B8A] mt-1">{coachName} · {branchName}</p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setEditOpen(true)}>
            <Edit className="h-3.5 w-3.5" />
            Editar
          </Button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Fecha", value: scheduledDate.toLocaleDateString("es-AR", { day: "2-digit", month: "short", year: "numeric" }), color: "text-[#44C8F5]" },
          { label: "Hora", value: scheduledDate.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }), color: "text-white" },
          { label: "Duración", value: `${gymClass.durationMinutes} min`, color: "text-[#9745F5]" },
          { label: "Ocupación", value: `${pct}%`, color: pct >= 90 ? "text-red-400" : pct >= 70 ? "text-yellow-400" : "text-green-400" },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl bg-[#161618] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-3">{kpi.label}</p>
            <p className={cn("font-[var(--font-bebas)] text-2xl leading-none", kpi.color)}>{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Detalles */}
        <div className="rounded-2xl bg-[#161618] p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-4">Información de la clase</p>
          {[
            { label: "Tipo", value: gymClass.type ? CLASS_TYPE_LABELS[gymClass.type] ?? gymClass.type : "—" },
            { label: "Nivel", value: gymClass.level ? LEVEL_LABELS[gymClass.level] ?? gymClass.level : "—" },
            { label: "Instructor", value: coachName },
            { label: "Sede", value: branchName },
            { label: "Lista de espera", value: gymClass.waitlist ? "Habilitada" : "Deshabilitada" },
            { label: "Requiere reserva", value: gymClass.requiresBooking ? "Sí" : "No" },
          ].map((f) => (
            <div key={f.label} className="flex justify-between border-b border-[#28282C] py-2.5 last:border-0">
              <span className="text-[12px] text-[#555570]">{f.label}</span>
              <span className="text-[12px] font-medium text-white">{f.value}</span>
            </div>
          ))}
        </div>

        {/* Capacidad */}
        <div className="rounded-2xl bg-[#161618] p-5 flex flex-col gap-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Capacidad</p>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#9745F5]" />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12px] text-[#8888AA]">Inscriptos</span>
                <span className="text-[13px] font-bold text-white">{gymClass.enrolled} / {gymClass.capacity}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#28282C]">
                <div
                  className={cn("h-2 rounded-full transition-all", pct >= 90 ? "bg-red-400" : pct >= 70 ? "bg-yellow-400" : "bg-[#44C8F5]")}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-4 py-3 mt-2">
            <Clock className="h-4 w-4 text-[#44C8F5] shrink-0" />
            <div>
              <p className="text-[12px] font-semibold text-white">{gymClass.durationMinutes} minutos</p>
              <p className="text-[11px] text-[#555570]">Duración de la clase</p>
            </div>
          </div>
          {gymClass.description && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-2">Descripción</p>
              <p className="text-[12px] text-[#8888AA] leading-relaxed">{gymClass.description}</p>
            </div>
          )}
        </div>
      </div>

      <InsightsSection
        title="Insights de la clase"
        subtitle="Demanda, capacidad y recomendaciones para este horario."
        insights={classInsights}
        maxItems={4}
      />

      <CreateClassWizard
        open={editOpen}
        onClose={() => setEditOpen(false)}
        mode="edit"
        initialData={gymClass}
      />
    </div>
  );
}
