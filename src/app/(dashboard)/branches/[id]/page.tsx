"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useBranchesStore } from "@/stores/branches-store";
import { useChainsStore } from "@/stores/chains-store";
import { useMembersStore } from "@/stores/members-store";
import { useCoachesStore } from "@/stores/coaches-store";
import { useClassesStore } from "@/stores/classes-store";
import { useRoomsStore } from "@/stores/rooms-store";
import { useToastStore } from "@/stores/toast-store";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { DotBadge, Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { ConfirmDeleteModal } from "@/components/ui/confirm-delete-modal";
import { InsightsSection } from "@/components/insights/insights-section";
import { InlineInsights } from "@/components/insights/inline-insight";
import { EntitySettingsPanel } from "@/components/ui/entity-settings-panel";
import { generateInsightsForContext } from "@/lib/insights/insights-engine";
import { useInsightsData } from "@/lib/insights/use-insights-data";
import { CreateSalonWizard } from "@/features/branches/create-salon-wizard";
import { CreateBranchWizard } from "@/features/branches/create-branch-wizard";
import { CreateClassWizard } from "@/features/classes/create-class-wizard";
import { CreateCoachWizard } from "@/features/coaches/create-coach-wizard";
import { CreateMemberWizard } from "@/features/members/create-member-wizard";
import { EditCoachModal } from "@/features/coaches/edit-coach-modal";
import { EditMemberModal } from "@/features/members/edit-member-modal";
import { ClassPreviewDrawer } from "@/features/classes/class-preview-drawer";
import { CoachPreviewDrawer } from "@/features/coaches/coach-preview-drawer";
import { MemberPreviewDrawer } from "@/features/members/member-preview-drawer";
import { cn } from "@/lib/utils";
import type { Branch, Room, GymClass, Coach, Member } from "@/types";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonDetailPage } from "@/components/loaders/skeleton";
import {
  ArrowLeft, MapPin, Users, Dumbbell, Calendar, Edit,
  Plus, Trash2, Layers, Clock, UserPlus, X
} from "lucide-react";

const TABS = ["Overview", "Salones", "Clases", "Entrenadores", "Socios", "Configuración"] as const;
type Tab = typeof TABS[number];

const ROOM_TYPE_LABELS: Record<string, string> = {
  musculacion: "Musculación", clases: "Clases", mixto: "Mixto",
  cardio: "Cardio", funcional: "Funcional", stretching: "Stretching",
};

export default function BranchDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const branch = useBranchesStore((s) => s.branches.find((b) => b.id === id));
  const chain = useChainsStore((s) => s.chains.find((c) => c.id === branch?.chainId));
  const allRooms = useRoomsStore((s) => s.rooms);
  const { deleteRoom, assignClassToRoom, unassignClassFromRoom, assignCoachToRoom, unassignCoachFromRoom } = useRoomsStore();
  const updateBranch = useBranchesStore((s) => s.updateBranch);
  const allMembers = useMembersStore((s) => s.members);
  const deleteMember = useMembersStore((s) => s.deleteMember);
  const allCoaches = useCoachesStore((s) => s.coaches);
  const deleteCoach = useCoachesStore((s) => s.deleteCoach);
  const allClasses = useClassesStore((s) => s.classes);
  const deleteClass = useClassesStore((s) => s.deleteClass);
  const show = useToastStore((s) => s.show);
  const user = useAuthStore((s) => s.user);
  const insightsData = useInsightsData();
  const rooms = allRooms.filter((r) => r.branchId === id);
  const members = allMembers.filter((m) => m.branchId === id);
  const coaches = allCoaches.filter((c) => c.branchId === id || c.branchIds?.includes(id));
  const classes = allClasses.filter((c) => c.branchId === id);
  const updateClass = useClassesStore((s) => s.updateClass);

  const [tab, setTab] = useState<Tab>("Overview");
  const [createSalonOpen, setCreateSalonOpen] = useState(false);
  const [editingSalon, setEditingSalon] = useState<Room | null>(null);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [createClassOpen, setCreateClassOpen] = useState(false);
  const [deleteRoomTarget, setDeleteRoomTarget] = useState<string | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedClassToAssign, setSelectedClassToAssign] = useState("");
  const [selectedCoachToAssign, setSelectedCoachToAssign] = useState("");

  // Tab preview states
  const [selectedClass, setSelectedClass] = useState<GymClass | null>(null);
  const [classPreviewOpen, setClassPreviewOpen] = useState(false);
  const [editClassTarget, setEditClassTarget] = useState<GymClass | null>(null);
  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);
  const [coachPreviewOpen, setCoachPreviewOpen] = useState(false);
  const [editCoachTarget, setEditCoachTarget] = useState<Coach | null>(null);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [memberPreviewOpen, setMemberPreviewOpen] = useState(false);
  const [editMemberTarget, setEditMemberTarget] = useState<Member | null>(null);
  const [createCoachOpen, setCreateCoachOpen] = useState(false);
  const [createMemberOpen, setCreateMemberOpen] = useState(false);
  const { isLoading } = useSectionLoading("branchDetail");

  if (isLoading) return <SkeletonDetailPage />;

  if (!branch) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-[#555570]">Sede no encontrada.</p>
        <Button variant="outline" onClick={() => router.back()}>Volver</Button>
      </div>
    );
  }

  const occupancy = Math.round((branch.membersCount / branch.capacity) * 100);
  const branchInsights = user
    ? generateInsightsForContext({ currentUser: user, contextType: "branch", entityId: id, data: insightsData })
    : [];
  const tabInsights = user && tab !== "Overview"
    ? generateInsightsForContext({ currentUser: user, contextType: "branch", entityId: id, activeTab: tab, data: insightsData })
    : [];

  const getRoomClasses = (room: Room) =>
    allClasses.filter((c) => c.salonId === room.id || room.assignedClassIds?.includes(c.id));

  const getRoomCoaches = (room: Room) =>
    allCoaches.filter((c) => room.assignedCoachIds?.includes(c.id));

  const availableClassesForRoom = selectedRoom
    ? allClasses.filter((c) =>
        (!c.branchId || c.branchId === id) &&
        c.salonId !== selectedRoom.id &&
        !selectedRoom.assignedClassIds?.includes(c.id)
      )
    : [];

  const availableCoachesForRoom = selectedRoom
    ? allCoaches.filter((c) =>
        (c.branchId === id || c.branchIds?.includes(id)) &&
        !selectedRoom.assignedCoachIds?.includes(c.id)
      )
    : [];

  const handleAssignClassToSelectedRoom = () => {
    if (!selectedRoom || !selectedClassToAssign) return;
    const cls = allClasses.find((c) => c.id === selectedClassToAssign);
    if (!cls) return;
    if (cls.salonId && cls.salonId !== selectedRoom.id) {
      unassignClassFromRoom(cls.salonId, cls.id);
    }
    updateClass(cls.id, {
      branchId: id,
      chainId: branch.chainId,
      salonId: selectedRoom.id,
      status: cls.status === "draft" && cls.scheduledAt ? "scheduled" : cls.status,
    });
    assignClassToRoom(selectedRoom.id, cls.id);
    setSelectedRoom((room) =>
      room ? { ...room, assignedClassIds: Array.from(new Set([...(room.assignedClassIds ?? []), cls.id])) } : room
    );
    setSelectedClassToAssign("");
    show(`Clase "${cls.name}" asignada a ${selectedRoom.name}`, "success");
  };

  const handleUnassignClassFromSelectedRoom = (cls: GymClass) => {
    if (!selectedRoom) return;
    updateClass(cls.id, { salonId: undefined, branchId: cls.branchId, chainId: cls.chainId });
    unassignClassFromRoom(selectedRoom.id, cls.id);
    setSelectedRoom((room) =>
      room ? { ...room, assignedClassIds: (room.assignedClassIds ?? []).filter((classId) => classId !== cls.id) } : room
    );
    show(`Clase "${cls.name}" quitada del salón`, "success");
  };

  const handleAssignCoachToSelectedRoom = () => {
    if (!selectedRoom || !selectedCoachToAssign) return;
    const coach = allCoaches.find((c) => c.id === selectedCoachToAssign);
    if (!coach) return;
    assignCoachToRoom(selectedRoom.id, coach.id);
    setSelectedRoom((room) =>
      room ? { ...room, assignedCoachIds: Array.from(new Set([...(room.assignedCoachIds ?? []), coach.id])) } : room
    );
    setSelectedCoachToAssign("");
    show(`Entrenador "${coach.name}" asignado a ${selectedRoom.name}`, "success");
  };

  const handleUnassignCoachFromSelectedRoom = (coach: Coach) => {
    if (!selectedRoom) return;
    unassignCoachFromRoom(selectedRoom.id, coach.id);
    setSelectedRoom((room) =>
      room ? { ...room, assignedCoachIds: (room.assignedCoachIds ?? []).filter((coachId) => coachId !== coach.id) } : room
    );
    show(`Entrenador "${coach.name}" quitado del salón`, "success");
  };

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
            <MapPin className="h-6 w-6 text-[#9745F5]" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="font-[var(--font-bebas)] text-4xl tracking-wide text-white leading-none">{branch.name}</h1>
              <DotBadge status={branch.status} />
            </div>
            <p className="text-[13px] text-[#6B6B8A] mt-1">
              {chain?.name} · {branch.address}, {branch.city}
            </p>
          </div>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#303033] text-[#555570] hover:text-white transition-colors"
            title="Editar sede"
            onClick={() => setEditingBranch(branch)}
          >
            <Edit className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0.5 border-b border-[#28282C]">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={cn(
              "px-4 py-2.5 text-[12px] font-semibold transition-colors border-b-2 -mb-px",
              tab === t
                ? "border-[#9745F5] text-white"
                : "border-transparent text-[#555570] hover:text-[#8888AA]"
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
              { icon: Users,    label: "Socios",        value: branch.membersCount, color: "text-[#44C8F5]" },
              { icon: Dumbbell, label: "Entrenadores",   value: branch.coachesCount, color: "text-[#9745F5]" },
              { icon: Calendar, label: "Clases activas", value: classes.filter((c) => c.status === "scheduled").length, color: "text-green-400" },
              { icon: Layers,   label: "Ocupación",      value: `${occupancy}%`, color: occupancy > 85 ? "text-red-400" : "text-[#F59E0B]" },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl bg-[#161618] p-5">
                <div className="flex items-center gap-2 mb-3">
                  <kpi.icon className={cn("h-4 w-4", kpi.color)} />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">{kpi.label}</p>
                </div>
                <p className={cn("font-[var(--font-bebas)] text-4xl leading-none", kpi.color)}>{kpi.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#161618] p-5">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Salones ({rooms.length})</p>
                <button onClick={() => setTab("Salones")} className="text-[11px] text-[#44C8F5] hover:underline">Ver todos</button>
              </div>
              {rooms.slice(0, 3).map((r) => (
                <div key={r.id} className="flex items-center justify-between py-2 border-b border-[#28282C] last:border-0">
                  <div>
                    <p className="text-[12px] font-semibold text-white">{r.name}</p>
                    <p className="text-[11px] text-[#555570]">{ROOM_TYPE_LABELS[r.type] ?? r.type}</p>
                  </div>
                  <span className="text-[11px] font-medium text-[#44C8F5]">{r.capacity} cupos</span>
                </div>
              ))}
              {rooms.length === 0 && (
                <button onClick={() => setCreateSalonOpen(true)}
                  className="w-full py-8 text-center text-[12px] text-[#555570] hover:text-[#44C8F5] transition-colors">
                  + Crear primer salón
                </button>
              )}
            </div>

            <div className="rounded-2xl bg-[#161618] p-5 flex flex-col gap-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Información</p>
              {branch.phone && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[#555570] w-20">Teléfono</span>
                  <span className="text-[12px] text-white">{branch.phone}</span>
                </div>
              )}
              {branch.email && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[#555570] w-20">Email</span>
                  <span className="text-[12px] text-white">{branch.email}</span>
                </div>
              )}
              {branch.openingHours && (
                <div className="flex items-start gap-2">
                  <Clock className="h-3.5 w-3.5 text-[#555570] mt-0.5 shrink-0" />
                  <span className="text-[12px] text-[#8888AA]">{branch.openingHours}</span>
                </div>
              )}
              {branch.services && branch.services.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {branch.services.map((s) => (
                    <span key={s} className="rounded-full bg-[#28282C] px-2.5 py-1 text-[11px] text-[#8888AA]">{s}</span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <InsightsSection
            title="Para revisar en esta sede"
            subtitle="Sugerencias según la actividad reciente."
            insights={branchInsights}
            maxItems={5}
          />
        </div>
      )}

      {/* Salones */}
      {tab === "Salones" && (
        <div className="flex flex-col gap-4">
          <InlineInsights insights={tabInsights} />
          <div className="flex items-center justify-between">
            <p className="text-[12px] text-[#555570]">{rooms.length} salones en esta sede</p>
            <Button size="sm" variant="outline" onClick={() => { setEditingSalon(null); setCreateSalonOpen(true); }}>
              <Plus className="h-3.5 w-3.5" />
              Crear salón
            </Button>
          </div>
          {rooms.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-[#161618] py-20 gap-4">
              <Layers className="h-10 w-10 text-[#303033]" />
              <p className="text-[13px] font-medium text-[#555570]">Sin salones configurados</p>
              <Button size="sm" variant="outline" onClick={() => setCreateSalonOpen(true)}>Crear primer salón</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {rooms.map((r) => {
                const roomClasses = getRoomClasses(r);
                const roomCoaches = getRoomCoaches(r);
                const scheduledCount = roomClasses.filter((c) => c.status === "scheduled" || c.status === "in_progress").length;
                const enrolled = roomClasses.reduce((sum, c) => sum + c.enrolled, 0);
                const loadPct = r.capacity > 0 ? Math.min(100, Math.round((enrolled / r.capacity) * 100)) : 0;
                return (
                <button
                  key={r.id}
                  className="group rounded-2xl border border-[#28282C] bg-[#161618] p-5 text-left transition-colors hover:border-[#3D3D40] hover:bg-[#1C1C1F]"
                  onClick={() => { setSelectedRoom(r); setSelectedClassToAssign(""); setSelectedCoachToAssign(""); }}
                >
                  <div className="flex flex-col gap-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[14px] font-semibold text-white">{r.name}</p>
                      <p className="text-[11px] text-[#555570] capitalize mt-0.5">
                        {ROOM_TYPE_LABELS[r.type] ?? r.type}
                      </p>
                    </div>
                    <Badge variant={r.status === "active" ? "primary" : "default"}>
                      {r.status === "active" ? "Activo" : r.status === "inactive" ? "Inactivo" : "Mantenim."}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: "Cupos", value: r.capacity },
                      { label: "Clases", value: roomClasses.length },
                      { label: "Trainers", value: roomCoaches.length },
                    ].map((metric) => (
                      <div key={metric.label} className="rounded-xl bg-[#1C1C1F] px-3 py-2">
                        <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#555570]">{metric.label}</p>
                        <p className="mt-1 text-[18px] font-semibold leading-none text-white">{metric.value}</p>
                      </div>
                    ))}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#555570]">Uso por clases</span>
                      <span className="text-[11px] font-semibold text-[#44C8F5]">{loadPct}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#28282C]">
                      <div
                        className={cn("h-full rounded-full", loadPct >= 90 ? "bg-red-400" : loadPct >= 70 ? "bg-yellow-400" : "bg-[#44C8F5]")}
                        style={{ width: `${loadPct}%` }}
                      />
                    </div>
                  </div>

                  {roomClasses.length > 0 ? (
                    <div className="flex flex-col gap-1.5">
                      {roomClasses.slice(0, 2).map((cls) => (
                        <div key={cls.id} className="flex items-center justify-between rounded-lg bg-[#0C0C0E] px-3 py-2">
                          <span className="min-w-0 truncate text-[11px] font-medium text-white">{cls.name}</span>
                          <DotBadge status={cls.status} className="shrink-0" />
                        </div>
                      ))}
                      {roomClasses.length > 2 && (
                        <p className="text-[10px] text-[#555570]">+{roomClasses.length - 2} clases más</p>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-[#303033] px-3 py-3 text-[11px] text-[#555570]">
                      Salón listo para recibir clases.
                    </div>
                  )}

                  {r.trainingFocus.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {r.trainingFocus.slice(0, 4).map((f) => (
                        <span key={f} className="rounded-full bg-[#9745F5]/10 px-2 py-0.5 text-[10px] font-medium text-[#9745F5]">{f}</span>
                      ))}
                      {r.trainingFocus.length > 4 && (
                        <span className="rounded-full bg-[#28282C] px-2 py-0.5 text-[10px] text-[#555570]">+{r.trainingFocus.length - 4}</span>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-[#28282C] pt-3">
                    <span className="text-[11px] text-[#555570]">{scheduledCount} activas/programadas</span>
                    <span className="text-[11px] font-semibold text-[#B985FF] group-hover:text-white">Gestionar</span>
                  </div>
                  </div>
                </button>
              );})}
            </div>
          )}
        </div>
      )}

      {/* Clases */}
      {tab === "Clases" && (
        <div className="flex flex-col gap-4">
          <InlineInsights insights={tabInsights} />
          <div className="flex items-center justify-between">
            <p className="text-[12px] text-[#555570]">{classes.length} clases en esta sede</p>
            <Button size="sm" variant="outline" onClick={() => setCreateClassOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Crear clase
            </Button>
          </div>
          <div className="rounded-2xl bg-[#161618] overflow-hidden">
            {classes.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-[12px] text-[#555570]">Sin clases registradas en esta sede.</p>
                <Button size="sm" variant="outline" className="mt-4" onClick={() => setCreateClassOpen(true)}>Crear primera clase</Button>
              </div>
            ) : classes.map((c) => {
              const d = c.scheduledAt ? new Date(c.scheduledAt) : null;
              return (
                <div
                  key={c.id}
                  className="flex items-center justify-between px-5 py-4 border-b border-[#202022] last:border-0 hover:bg-[#1C1C1F] cursor-pointer transition-colors"
                  onClick={() => { setSelectedClass(c); setClassPreviewOpen(true); }}
                >
                  <div>
                    <p className="text-[13px] font-semibold text-white">{c.name}</p>
                    <p className="text-[11px] text-[#555570]">
                      {d
                        ? `${d.toLocaleDateString("es-AR", { day: "2-digit", month: "short" })} · ${d.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })} · ${c.durationMinutes} min`
                        : "Sin programar · Borrador"}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[12px] text-[#8888AA]">{c.enrolled}/{c.capacity}</span>
                    <DotBadge status={c.status === "scheduled" ? "active" : c.status === "cancelled" ? "inactive" : "pending"} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Entrenadores */}
      {tab === "Entrenadores" && (
        <div className="flex flex-col gap-4">
          <InlineInsights insights={tabInsights} />
          <div className="flex items-center justify-between">
            <p className="text-[12px] text-[#555570]">{coaches.length} entrenadores en esta sede</p>
            <Button size="sm" variant="outline" onClick={() => setCreateCoachOpen(true)}>
              <UserPlus className="h-3.5 w-3.5" />
              Agregar entrenador
            </Button>
          </div>
          <div className="rounded-2xl bg-[#161618] overflow-hidden">
            {coaches.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-[12px] text-[#555570]">Sin entrenadores en esta sede.</p>
                <Button size="sm" variant="outline" className="mt-4" onClick={() => setCreateCoachOpen(true)}>Agregar entrenador</Button>
              </div>
            ) : coaches.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between px-5 py-4 border-b border-[#202022] last:border-0 hover:bg-[#1C1C1F] cursor-pointer transition-colors"
                onClick={() => { setSelectedCoach(c); setCoachPreviewOpen(true); }}
              >
                <div className="flex items-center gap-3">
                  <Avatar name={c.name} size="sm" />
                  <div>
                    <p className="text-[13px] font-semibold text-white">{c.name}</p>
                    <p className="text-[11px] text-[#555570]">{c.specialty}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-[#8888AA]">{c.membersCount} alumnos</span>
                  <DotBadge status={c.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Socios */}
      {tab === "Socios" && (
        <div className="flex flex-col gap-4">
          <InlineInsights insights={tabInsights} />
          <div className="flex items-center justify-between">
            <p className="text-[12px] text-[#555570]">{members.length} socios en esta sede</p>
            <Button size="sm" variant="outline" onClick={() => setCreateMemberOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Agregar socio
            </Button>
          </div>
          <div className="rounded-2xl bg-[#161618] overflow-hidden">
            {members.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-[12px] text-[#555570]">Sin socios en esta sede.</p>
                <Button size="sm" variant="outline" className="mt-4" onClick={() => setCreateMemberOpen(true)}>Agregar socio</Button>
              </div>
            ) : members.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between px-5 py-4 border-b border-[#202022] last:border-0 hover:bg-[#1C1C1F] cursor-pointer transition-colors"
                onClick={() => { setSelectedMember(m); setMemberPreviewOpen(true); }}
              >
                <div className="flex items-center gap-3">
                  <Avatar name={m.name} size="sm" />
                  <div>
                    <p className="text-[13px] font-semibold text-white">{m.name}</p>
                    <p className="text-[11px] text-[#555570]">{m.membershipType}</p>
                  </div>
                </div>
                <DotBadge status={m.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Configuración */}
      {tab === "Configuración" && (
        <EntitySettingsPanel
          sections={[
            { title: "Identidad", fields: [
              { label: "Nombre", value: branch.name },
              { label: "Cadena", value: chain?.name },
              { label: "Estado", value: branch.status },
            ] },
            { title: "Ubicación y contacto", fields: [
              { label: "Dirección", value: branch.address },
              { label: "Ciudad", value: branch.city },
              { label: "Provincia", value: branch.province },
              { label: "País", value: branch.country },
              { label: "Teléfono", value: branch.phone },
              { label: "Email", value: branch.email },
            ] },
            { title: "Servicios y capacidad", fields: [
              { label: "Capacidad", value: branch.capacity },
              { label: "Horarios", value: branch.openingHours },
            ], chips: branch.services },
          ]}
          onEdit={() => setEditingBranch(branch)}
          onDeactivate={() => { updateBranch(branch.id, { status: "inactive" }); show("Sede desactivada", "success"); }}
        />
      )}

      {/* Room preview panel */}
      {selectedRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setSelectedRoom(null)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-[#161618] border border-[#28282C] p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[16px] font-bold text-white">{selectedRoom.name}</p>
                <p className="text-[12px] text-[#555570] mt-0.5">{ROOM_TYPE_LABELS[selectedRoom.type] ?? selectedRoom.type}</p>
              </div>
              <button onClick={() => setSelectedRoom(null)} className="text-[#555570] hover:text-white transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {[
                { label: "Capacidad", value: `${selectedRoom.capacity} personas` },
                { label: "Estado", value: selectedRoom.status === "active" ? "Activo" : selectedRoom.status === "inactive" ? "Inactivo" : "En mantenimiento" },
              ].map((f) => (
                <div key={f.label} className="flex justify-between border-b border-[#28282C] py-2 last:border-0">
                  <span className="text-[12px] text-[#555570]">{f.label}</span>
                  <span className="text-[12px] font-medium text-white">{f.value}</span>
                </div>
              ))}
            </div>

            {selectedRoom.trainingFocus.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#555570] mb-2">Enfoque</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedRoom.trainingFocus.map((f) => (
                    <span key={f} className="rounded-full bg-[#9745F5]/10 px-2.5 py-1 text-[11px] font-medium text-[#9745F5]">{f}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#555570]">Clases asignadas</p>
                <span className="text-[10px] text-[#555570]">{getRoomClasses(selectedRoom).length}</span>
              </div>
              {getRoomClasses(selectedRoom).length > 0 ? (
                <div className="flex flex-col gap-1.5">
                  {getRoomClasses(selectedRoom).map((cls) => (
                    <div key={cls.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#1C1C1F] px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-semibold text-white">{cls.name}</p>
                        <p className="text-[10px] text-[#555570]">{cls.capacity} cupos · {cls.durationMinutes} min</p>
                      </div>
                      <button
                        className="shrink-0 text-[10px] font-semibold text-red-400 hover:text-red-300"
                        onClick={() => handleUnassignClassFromSelectedRoom(cls)}
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-[#1C1C1F] px-3 py-3 text-[12px] text-[#555570]">Todavía no tiene clases.</p>
              )}
              <div className="flex gap-2">
                <select
                  value={selectedClassToAssign}
                  onChange={(e) => setSelectedClassToAssign(e.target.value)}
                  className="h-9 min-w-0 flex-1 rounded-xl border border-[#303033] bg-[#1C1C1F] px-3 text-[12px] text-white focus:outline-none focus:border-[#9745F5]/50"
                >
                  <option value="">Asignar clase...</option>
                  {availableClassesForRoom.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}{cls.status === "draft" ? " · borrador" : ""}
                    </option>
                  ))}
                </select>
                <Button size="sm" variant="outline" onClick={handleAssignClassToSelectedRoom} disabled={!selectedClassToAssign}>
                  Asignar
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#555570]">Entrenadores del salón</p>
                <span className="text-[10px] text-[#555570]">{getRoomCoaches(selectedRoom).length}</span>
              </div>
              {getRoomCoaches(selectedRoom).length > 0 ? (
                <div className="flex flex-col gap-1.5">
                  {getRoomCoaches(selectedRoom).map((coach) => (
                    <div key={coach.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#1C1C1F] px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-semibold text-white">{coach.name}</p>
                        <p className="text-[10px] text-[#555570]">{coach.specialty}</p>
                      </div>
                      <button
                        className="shrink-0 text-[10px] font-semibold text-red-400 hover:text-red-300"
                        onClick={() => handleUnassignCoachFromSelectedRoom(coach)}
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-[#1C1C1F] px-3 py-3 text-[12px] text-[#555570]">Sin entrenadores asignados.</p>
              )}
              <div className="flex gap-2">
                <select
                  value={selectedCoachToAssign}
                  onChange={(e) => setSelectedCoachToAssign(e.target.value)}
                  className="h-9 min-w-0 flex-1 rounded-xl border border-[#303033] bg-[#1C1C1F] px-3 text-[12px] text-white focus:outline-none focus:border-[#44C8F5]/50"
                >
                  <option value="">Asignar entrenador...</option>
                  {availableCoachesForRoom.map((coach) => (
                    <option key={coach.id} value={coach.id}>{coach.name}</option>
                  ))}
                </select>
                <Button size="sm" variant="outline" onClick={handleAssignCoachToSelectedRoom} disabled={!selectedCoachToAssign}>
                  Asignar
                </Button>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline" size="sm" className="flex-1"
                onClick={() => {
                  setEditingSalon(selectedRoom);
                  setSelectedRoom(null);
                  setCreateSalonOpen(true);
                }}
              >
                <Edit className="h-3.5 w-3.5" />
                Editar
              </Button>
              <Button
                variant="danger" size="sm"
                onClick={() => {
                  setDeleteRoomTarget(selectedRoom.id);
                  setSelectedRoom(null);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Eliminar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <CreateSalonWizard
        branchId={id}
        open={createSalonOpen}
        onClose={() => { setCreateSalonOpen(false); setEditingSalon(null); }}
        mode={editingSalon ? "edit" : "create"}
        initialData={editingSalon ?? undefined}
      />
      <CreateBranchWizard
        open={!!editingBranch}
        onClose={() => setEditingBranch(null)}
        mode="edit"
        initialData={editingBranch ?? undefined}
      />
      <CreateClassWizard
        open={createClassOpen}
        onClose={() => setCreateClassOpen(false)}
        defaultBranchId={id}
      />
      <ClassPreviewDrawer
        gymClass={selectedClass}
        open={classPreviewOpen}
        onClose={() => setClassPreviewOpen(false)}
        onEdit={(gymClass) => {
          setClassPreviewOpen(false);
          setEditClassTarget(gymClass);
        }}
        onDelete={(gymClass) => {
          deleteClass(gymClass.id);
          setClassPreviewOpen(false);
          show("Clase eliminada", "success");
        }}
      />
      <CoachPreviewDrawer
        coach={selectedCoach}
        open={coachPreviewOpen}
        onClose={() => setCoachPreviewOpen(false)}
        onEdit={(coach) => {
          setCoachPreviewOpen(false);
          setEditCoachTarget(coach);
        }}
        onDelete={(coach) => {
          deleteCoach(coach.id);
          show("Entrenador eliminado", "success");
          setCoachPreviewOpen(false);
        }}
      />
      <MemberPreviewDrawer
        member={selectedMember}
        open={memberPreviewOpen}
        onClose={() => setMemberPreviewOpen(false)}
        onEdit={(member) => {
          setMemberPreviewOpen(false);
          setEditMemberTarget(member);
        }}
        onDelete={(member) => {
          deleteMember(member.id);
          show("Socio eliminado", "success");
          setMemberPreviewOpen(false);
        }}
      />
      <CreateCoachWizard open={createCoachOpen} onClose={() => setCreateCoachOpen(false)} />
      <CreateMemberWizard open={createMemberOpen} onClose={() => setCreateMemberOpen(false)} />
      <EditCoachModal coach={editCoachTarget} open={!!editCoachTarget} onClose={() => setEditCoachTarget(null)} />
      <EditMemberModal member={editMemberTarget} open={!!editMemberTarget} onClose={() => setEditMemberTarget(null)} />
      <CreateClassWizard
        open={!!editClassTarget}
        onClose={() => setEditClassTarget(null)}
        mode="edit"
        initialData={editClassTarget ?? undefined}
        defaultBranchId={id}
      />
      <ConfirmDeleteModal
        open={!!deleteRoomTarget}
        onClose={() => setDeleteRoomTarget(null)}
        onConfirm={() => {
          if (deleteRoomTarget) {
            allClasses
              .filter((cls) => cls.salonId === deleteRoomTarget)
              .forEach((cls) => updateClass(cls.id, { salonId: undefined }));
            deleteRoom(deleteRoomTarget);
            show("Salón eliminado", "success");
            setDeleteRoomTarget(null);
          }
        }}
        title="¿Eliminar este salón?"
        description="Se eliminará el salón y su configuración."
      />
    </div>
  );
}




