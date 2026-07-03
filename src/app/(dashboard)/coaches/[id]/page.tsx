"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useCoachesStore } from "@/stores/coaches-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useMembersStore } from "@/stores/members-store";
import { useClassesStore } from "@/stores/classes-store";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { DotBadge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { InsightsSection } from "@/components/insights/insights-section";
import { InlineInsights } from "@/components/insights/inline-insight";
import { generateInsightsForContext } from "@/lib/insights/insights-engine";
import { useInsightsData } from "@/lib/insights/use-insights-data";
import { cn } from "@/lib/utils";
import { ArrowLeft, Edit } from "lucide-react";
import { EditCoachModal } from "@/features/coaches/edit-coach-modal";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonDetailPage } from "@/components/loaders/skeleton";

const TABS = ["Overview", "Alumnos", "Clases", "Configuración"] as const;
type Tab = typeof TABS[number];

export default function CoachDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [tab, setTab] = useState<Tab>("Overview");
  const [editOpen, setEditOpen] = useState(false);

  const coach = useCoachesStore((s) => s.coaches.find((c) => c.id === id));
  const branches = useBranchesStore((s) => s.branches);
  const allMembers = useMembersStore((s) => s.members);
  const allClasses = useClassesStore((s) => s.classes);
  const user = useAuthStore((s) => s.user);
  const insightsData = useInsightsData();
  const { isLoading } = useSectionLoading("coachDetail");

  if (isLoading) return <SkeletonDetailPage />;

  if (!coach) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-[#555570]">Entrenador no encontrado.</p>
        <Button variant="outline" onClick={() => router.back()}>Volver</Button>
      </div>
    );
  }

  const branchName = branches.find((b) => b.id === coach.branchId)?.name ?? "—";
  const assignedMembers = allMembers.filter((m) => m.coachId === coach.id);
  const assignedClasses = allClasses.filter((c) => c.coachId === coach.id);
  const coachInsights = user
    ? generateInsightsForContext({ currentUser: user, contextType: "coach", entityId: id, data: insightsData })
    : [];
  const tabInsights = user && tab !== "Overview"
    ? generateInsightsForContext({ currentUser: user, contextType: "coach", entityId: id, activeTab: tab, data: insightsData })
    : [];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button onClick={() => router.back()}
          className="mt-1 flex h-8 w-8 items-center justify-center rounded-lg border border-[#303033] text-[#555570] hover:text-white transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex flex-1 items-center gap-4">
          <Avatar name={coach.name} size="lg" />
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="font-[var(--font-bebas)] text-4xl tracking-wide text-white leading-none">{coach.name}</h1>
              <DotBadge status={coach.status} />
            </div>
            <p className="text-[13px] text-[#44C8F5] mt-0.5">{coach.specialty}</p>
            <p className="text-[12px] text-[#6B6B8A]">{coach.email}</p>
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
              { label: "Alumnos", value: assignedMembers.length, color: "text-[#9745F5]" },
              { label: "Clases", value: assignedClasses.length, color: "text-[#44C8F5]" },
              { label: "Experiencia", value: coach.experience ? `${coach.experience} años` : "—", color: "text-white" },
              { label: "Sede", value: branchName, color: "text-green-400" },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl bg-[#161618] p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-3">{kpi.label}</p>
                <p className={cn("font-[var(--font-bebas)] text-2xl leading-none", kpi.color)}>{kpi.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#161618] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-4">Perfil</p>
              {[
                { label: "Teléfono", value: coach.phone },
                { label: "Sede", value: branchName },
                { label: "Ingreso", value: coach.joinedAt },
                { label: "Experiencia", value: coach.experience ? `${coach.experience} años` : "—" },
              ].map((f) => (
                <div key={f.label} className="flex justify-between border-b border-[#28282C] py-2.5 last:border-0">
                  <span className="text-[12px] text-[#555570]">{f.label}</span>
                  <span className="text-[12px] font-medium text-white">{f.value}</span>
                </div>
              ))}
              {coach.certifications && coach.certifications.length > 0 && (
                <div className="mt-3">
                  <p className="text-[10px] text-[#555570] mb-2">Certificaciones</p>
                  <div className="flex flex-wrap gap-1.5">
                    {coach.certifications.map((cert) => (
                      <span key={cert} className="rounded-full bg-[#28282C] px-2.5 py-1 text-[11px] text-[#8888AA]">{cert}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-[#161618] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-4">Últimos alumnos</p>
              {assignedMembers.slice(0, 5).map((m) => (
                <div key={m.id} className="flex items-center gap-3 py-2 border-b border-[#28282C] last:border-0">
                  <Avatar name={m.name} size="sm" />
                  <div>
                    <p className="text-[12px] font-semibold text-white">{m.name}</p>
                    <p className="text-[10px] text-[#555570]">{m.membershipType}</p>
                  </div>
                  <DotBadge status={m.status} />
                </div>
              ))}
              {assignedMembers.length === 0 && <p className="text-[12px] text-[#555570]">Sin alumnos asignados.</p>}
            </div>
          </div>

          {coach.bio && (
            <div className="rounded-2xl bg-[#161618] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-3">Bio</p>
              <p className="text-[13px] text-[#8888AA] leading-relaxed">{coach.bio}</p>
            </div>
          )}

          <InsightsSection
            title="Sugerencias sobre este entrenador"
            subtitle="Acciones sugeridas según su actividad reciente."
            insights={coachInsights}
            maxItems={4}
          />
        </div>
      )}

      {/* Alumnos */}
      {tab === "Alumnos" && (
        <div className="flex flex-col gap-4">
          <InlineInsights insights={tabInsights} />
          <div className="rounded-2xl bg-[#161618] overflow-hidden">
            {assignedMembers.length === 0 ? (
              <div className="py-16 text-center"><p className="text-[13px] text-[#555570]">Sin alumnos asignados.</p></div>
            ) : assignedMembers.map((m) => (
              <div key={m.id} className="flex items-center justify-between px-5 py-4 border-b border-[#202022] last:border-0 hover:bg-[#1C1C1F] cursor-pointer"
                onClick={() => router.push(`/members/${m.id}`)}>
                <div className="flex items-center gap-3">
                  <Avatar name={m.name} size="sm" />
                  <div>
                    <p className="text-[13px] font-semibold text-white">{m.name}</p>
                    <p className="text-[11px] text-[#555570]">{m.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-[#8888AA]">{m.membershipType}</span>
                  <DotBadge status={m.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Clases */}
      {tab === "Clases" && (
        <div className="flex flex-col gap-4">
          <InlineInsights insights={tabInsights} />
          <div className="rounded-2xl bg-[#161618] overflow-hidden">
            {assignedClasses.length === 0 ? (
              <div className="py-16 text-center"><p className="text-[13px] text-[#555570]">Sin clases asignadas.</p></div>
            ) : assignedClasses.map((c) => {
              const d = new Date(c.scheduledAt);
              return (
                <div key={c.id} className="flex items-center justify-between px-5 py-4 border-b border-[#202022] last:border-0">
                  <div>
                    <p className="text-[13px] font-semibold text-white">{c.name}</p>
                    <p className="text-[11px] text-[#555570]">
                      {d.toLocaleDateString("es-AR", { day: "2-digit", month: "short" })} · {d.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })} · {c.durationMinutes} min
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] text-[#44C8F5]">{c.enrolled}/{c.capacity}</span>
                    <DotBadge status={c.status} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Configuración */}
      {tab === "Configuración" && (
        <div className="max-w-lg rounded-2xl bg-[#161618] p-6 flex flex-col gap-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Datos del entrenador</p>
          {[
            { label: "Nombre", value: coach.name },
            { label: "Email", value: coach.email },
            { label: "Especialidad", value: coach.specialty },
            { label: "Estado", value: coach.status },
          ].map((f) => (
            <div key={f.label} className="flex justify-between border-b border-[#28282C] pb-3 last:border-0">
              <span className="text-[12px] text-[#555570]">{f.label}</span>
              <span className="text-[12px] font-medium text-white capitalize">{f.value}</span>
            </div>
          ))}
          <Button variant="primary" size="sm" className="self-start mt-2" onClick={() => setEditOpen(true)}>
            <Edit className="h-3.5 w-3.5" />
            Editar entrenador
          </Button>
        </div>
      )}

      <EditCoachModal
        coach={coach}
        open={editOpen}
        onClose={() => setEditOpen(false)}
      />
    </div>
  );
}
